#!/usr/bin/env python3
"""
SAP Business One (SQL Server) -> Web App (MySQL/MariaDB) incremental sync

  python sync_sap.py --job items          # สินค้า   OITM          -> products
  python sync_sap.py --job orders         # ออเดอร์  ORDR + RDR1   -> orders + order_lines
  python sync_sap.py --job all --full     # ดึงทั้งหมดโดยไม่สน watermark
  python sync_sap.py --job all --dry-run  # อ่านจาก SAP อย่างเดียว ไม่เขียนลง MySQL

แนวคิดหลัก
  * Incremental: เก็บ watermark (last_sync_at) แยกต่อ job ในตาราง sync_state
    แล้วดึงเฉพาะแถวที่ UpdateDate >= วันที่ของ watermark
    (UpdateDate ของ SAP เก็บแค่วันที่ จึงดึงซ้ำของวันเดิมได้ แต่ upsert ทำให้ไม่มีผลเสีย)
  * Idempotent: ใช้ INSERT ... ON DUPLICATE KEY UPDATE ด้วย key ธรรมชาติ
    (products.sku = ItemCode, orders.doc_entry = DocEntry, order_lines(order_id, line_num))
    รันซ้ำกี่รอบผลก็เหมือนเดิม
  * Fail ครึ่งทาง: ออเดอร์ 1 ใบ = 1 transaction (หัว + รายการ commit พร้อมกัน)
    ถ้ามี record ใด fail จะไม่ขยับ watermark รอบหน้าจึงดึงช่วงเดิมมาลองใหม่
  * Retry + logging + แจ้งเตือนผ่าน webhook
  * อ่านจาก SAP DB ได้ แต่ห้ามเขียนลงตรง: การเขียนให้ใช้ service_layer.py
"""
from __future__ import annotations

import argparse
import logging
import os
import sys
import time
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime, date
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Callable, Iterator, Sequence, TypeVar

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

BATCH_SIZE = int(os.getenv("SYNC_BATCH_SIZE", "500"))
MAX_RETRIES = int(os.getenv("SYNC_MAX_RETRIES", "3"))
EPOCH = datetime(2000, 1, 1)

log = logging.getLogger("sap_sync")
T = TypeVar("T")


# --------------------------------------------------------------------------- #
# Logging
# --------------------------------------------------------------------------- #
def setup_logging(verbose: bool) -> None:
    # console ของ Windows อาจเป็น cp1252 ซึ่งพิมพ์ภาษาไทยไม่ได้
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    (BASE_DIR / "logs").mkdir(exist_ok=True)
    fmt = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
    file_handler = RotatingFileHandler(BASE_DIR / "logs" / "sync.log", maxBytes=5_000_000, backupCount=5, encoding="utf-8")
    file_handler.setFormatter(fmt)
    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(fmt)
    log.setLevel(logging.DEBUG if verbose else logging.INFO)
    log.addHandler(file_handler)
    log.addHandler(console)


# --------------------------------------------------------------------------- #
# Retry
# --------------------------------------------------------------------------- #
def with_retry(fn: Callable[[], T], what: str, retries: int = MAX_RETRIES) -> T:
    """เรียก fn ซ้ำแบบ exponential backoff (1s, 2s, 4s ...) สำหรับ error ชั่วคราว เช่น network"""
    for attempt in range(1, retries + 1):
        try:
            return fn()
        except Exception as exc:  # noqa: BLE001 - ต้องการ retry ทุกชนิดของ connection error
            if attempt == retries:
                raise
            wait = 2 ** (attempt - 1)
            log.warning("%s ล้มเหลว (ครั้งที่ %d/%d): %s, ลองใหม่ใน %ss", what, attempt, retries, exc, wait)
            time.sleep(wait)
    raise RuntimeError("unreachable")


# --------------------------------------------------------------------------- #
# Connections
# --------------------------------------------------------------------------- #
class SapDb:
    """ห่อ connection ของ SQL Server ให้ใช้ query แบบ ? เหมือนกันทั้ง pyodbc และ python-tds"""

    def __init__(self, conn, driver: str) -> None:
        self.conn = conn
        self.driver = driver

    def rows(self, sql: str, params: Sequence) -> list[dict]:
        cur = self.conn.cursor()
        try:
            if self.driver == "pyodbc":
                cur.execute(sql, *params)
            else:  # python-tds ใช้ paramstyle %s
                cur.execute(sql.replace("?", "%s"), tuple(params))
            cols = [c[0] for c in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]
        finally:
            cur.close()

    def close(self) -> None:
        self.conn.close()


def connect_sap() -> SapDb:
    """
    SAP_DRIVER=auto (ค่าเริ่มต้น): ใช้ pyodbc ก่อน ถ้าโหลดไม่ได้จะใช้ python-tds แทน
    (python-tds เป็น Python ล้วน ใช้ได้บนเครื่องที่ policy บล็อก DLL ของ pyodbc เช่น Windows Smart App Control)
    """
    host = os.getenv("SAP_MSSQL_HOST", "127.0.0.1")
    port = int(os.getenv("SAP_MSSQL_PORT", "1433"))
    database = os.getenv("SAP_MSSQL_DATABASE")
    user = os.getenv("SAP_MSSQL_USER")
    password = os.getenv("SAP_MSSQL_PASSWORD")
    driver = os.getenv("SAP_DRIVER", "auto")

    if driver in ("auto", "pyodbc"):
        try:
            import pyodbc

            odbc_driver = os.getenv("SAP_MSSQL_DRIVER", "ODBC Driver 18 for SQL Server")
            if odbc_driver not in pyodbc.drivers():
                raise ImportError(f"ไม่พบ ODBC driver '{odbc_driver}' ในเครื่อง")

            conn_str = (
                f"DRIVER={{{odbc_driver}}};"
                f"SERVER={host},{port};DATABASE={database};UID={user};PWD={password};"
                f"TrustServerCertificate={os.getenv('SAP_MSSQL_TRUST_CERT', 'yes')};"
                "ApplicationIntent=ReadOnly;"
            )
            conn = with_retry(lambda: pyodbc.connect(conn_str, timeout=15, readonly=True), "เชื่อมต่อ SAP SQL Server")
            log.info("เชื่อม SAP ด้วย pyodbc")
            return SapDb(conn, "pyodbc")
        except ImportError as exc:
            if driver == "pyodbc":
                raise
            log.warning("โหลด pyodbc ไม่ได้ (%s) → ใช้ python-tds แทน", exc)

    import pytds

    conn = with_retry(
        lambda: pytds.connect(server=host, port=port, database=database, user=user, password=password,
                              login_timeout=15, readonly=True),
        "เชื่อมต่อ SAP SQL Server",
    )
    log.info("เชื่อม SAP ด้วย python-tds")
    return SapDb(conn, "pytds")


def connect_web():
    import pymysql

    return with_retry(
        lambda: pymysql.connect(
            host=os.getenv("WEB_MYSQL_HOST", "127.0.0.1"),
            port=int(os.getenv("WEB_MYSQL_PORT", "3306")),
            user=os.getenv("WEB_MYSQL_USER"),
            password=os.getenv("WEB_MYSQL_PASSWORD"),
            database=os.getenv("WEB_MYSQL_DATABASE"),
            charset="utf8mb4",
            autocommit=False,  # คุม transaction เอง
            cursorclass=pymysql.cursors.DictCursor,
        ),
        "เชื่อมต่อ MySQL",
    )


@contextmanager
def transaction(conn) -> Iterator[object]:
    """with transaction(conn) as cur: ... → commit เมื่อสำเร็จ, rollback เมื่อ error"""
    cur = conn.cursor()
    try:
        yield cur
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()


def sap_rows(sap: SapDb, sql: str, params: Sequence) -> list[dict]:
    return sap.rows(sql, params)


def chunks(items: list[T], size: int) -> Iterator[list[T]]:
    for i in range(0, len(items), size):
        yield items[i : i + size]


# --------------------------------------------------------------------------- #
# Watermark (sync_state)
# --------------------------------------------------------------------------- #
def get_watermark(web, job: str) -> datetime:
    with web.cursor() as cur:
        cur.execute("SELECT last_sync_at FROM sync_state WHERE job = %s", (job,))
        row = cur.fetchone()
    return row["last_sync_at"] if row and row["last_sync_at"] else EPOCH


def save_state(web, job: str, status: str, message: str, last_sync_at: datetime | None) -> None:
    """บันทึกสถานะ: ถ้า last_sync_at เป็น None (มี error) จะคง watermark เดิมไว้"""
    with transaction(web) as cur:
        cur.execute(
            """
            INSERT INTO sync_state (job, last_sync_at, last_status, last_message, updated_at)
            VALUES (%s, %s, %s, %s, NOW())
            ON DUPLICATE KEY UPDATE
                last_sync_at = COALESCE(VALUES(last_sync_at), last_sync_at),
                last_status  = VALUES(last_status),
                last_message = VALUES(last_message),
                updated_at   = NOW()
            """,
            (job, last_sync_at, status, message[:1000]),
        )


# --------------------------------------------------------------------------- #
# Result
# --------------------------------------------------------------------------- #
@dataclass
class JobResult:
    job: str
    read: int = 0
    written: int = 0
    failed: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.failed

    def summary(self) -> str:
        s = f"อ่าน {self.read}, เขียน {self.written}, ล้มเหลว {len(self.failed)}"
        if self.failed:
            s += f" (เช่น {', '.join(self.failed[:5])})"
        return s


# --------------------------------------------------------------------------- #
# Job: items (OITM -> products)
# --------------------------------------------------------------------------- #
SQL_ITEMS = """
SELECT  T0.ItemCode, T0.ItemName, T0.FrgnName, T0.ItmsGrpCod,
        T0.OnHand, T0.validFor, T0.frozenFor, T0.UpdateDate
FROM    OITM T0
WHERE   T0.UpdateDate >= ?
ORDER BY T0.ItemCode
OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
"""

# ข้อควรระวัง: ON DUPLICATE KEY ทำงานกับ unique key "ทุกตัว" (sku และ slug)
# slug ของสินค้าใหม่สร้างจาก ItemCode ถ้า ItemCode สองตัว slugify แล้วได้ค่าเดียวกัน (เช่น "A.1" กับ "A-1")
# แถวหลังจะไปทับแถวแรก งานจริงควรตรวจ slug ซ้ำก่อน insert หรือเติม suffix
#
# เขียนทับเฉพาะฟิลด์ที่ SAP เป็นเจ้าของ ส่วนคำอธิบาย/รูป/สินค้าแนะนำที่ทีมเว็บแก้ไว้จะไม่ถูกทับ
# ใช้ VALUES() เพื่อให้ใช้ได้ทั้ง MySQL 8 และ MariaDB
UPSERT_PRODUCT = """
INSERT INTO products
    (sku, name, name_en, slug, category_id, stock_qty, is_active, is_featured, sap_updated_at, created_at, updated_at)
VALUES
    (%(sku)s, %(name)s, %(name_en)s, %(slug)s,
     (SELECT id FROM categories WHERE sap_group_code = %(group)s LIMIT 1),
     %(stock)s, %(active)s, 0, %(updated)s, NOW(), NOW())
ON DUPLICATE KEY UPDATE
    name           = VALUES(name),
    name_en        = COALESCE(VALUES(name_en), name_en),
    category_id    = COALESCE(category_id, VALUES(category_id)),
    stock_qty      = VALUES(stock_qty),
    is_active      = VALUES(is_active),
    sap_updated_at = VALUES(sap_updated_at),
    updated_at     = NOW()
"""


def slugify(code: str) -> str:
    return "".join(ch if ch.isalnum() else "-" for ch in code.lower()).strip("-")


def map_item(row: dict) -> dict:
    active = row["validFor"] == "Y" and row.get("frozenFor") != "Y"
    return {
        "sku": row["ItemCode"].strip(),
        "name": (row["ItemName"] or row["ItemCode"]).strip(),
        "name_en": (row["FrgnName"] or "").strip() or None,
        "slug": slugify(row["ItemCode"]),
        "group": row["ItmsGrpCod"],
        "stock": float(row["OnHand"] or 0),
        "active": 1 if active else 0,
        "updated": to_datetime(row["UpdateDate"]),
    }


def sync_items(sap, web, since: datetime, dry_run: bool) -> JobResult:
    result = JobResult("items")
    offset = 0
    while True:
        rows = with_retry(lambda: sap_rows(sap, SQL_ITEMS, (since.date(), offset, BATCH_SIZE)), "อ่าน OITM")
        if not rows:
            break
        result.read += len(rows)
        items = [map_item(r) for r in rows]

        if not dry_run:
            try:
                # ทั้ง batch ใน transaction เดียว (เร็ว)
                with transaction(web) as cur:
                    cur.executemany(UPSERT_PRODUCT, items)
                result.written += len(items)
            except Exception as exc:  # noqa: BLE001
                # batch พัง → ถอยมาทำทีละแถว เพื่อหาแถวที่มีปัญหาและไม่ให้แถวดีเสียไปด้วย
                log.warning("batch สินค้าล้มเหลว (%s) → ลองทีละแถว", exc)
                for item in items:
                    try:
                        with transaction(web) as cur:
                            cur.execute(UPSERT_PRODUCT, item)
                        result.written += 1
                    except Exception as row_exc:  # noqa: BLE001
                        log.error("สินค้า %s: %s", item["sku"], row_exc)
                        result.failed.append(item["sku"])

        log.info("items: offset %d → %d แถว", offset, len(rows))
        offset += BATCH_SIZE
    return result


# --------------------------------------------------------------------------- #
# Job: orders (ORDR + RDR1 -> orders + order_lines)
# --------------------------------------------------------------------------- #
SQL_ORDERS = """
SELECT  T0.DocEntry, T0.DocNum, T0.CardCode, T0.CardName, T0.DocDate, T0.DocDueDate,
        T0.DocTotal, T0.DocCur, T0.DocStatus, T0.CANCELED, T0.UpdateDate
FROM    ORDR T0
WHERE   T0.UpdateDate >= ?
ORDER BY T0.DocEntry
OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
"""

SQL_LINES = """
SELECT  T1.DocEntry, T1.LineNum, T1.ItemCode, T1.Dscription, T1.Quantity, T1.Price, T1.LineTotal
FROM    RDR1 T1
WHERE   T1.DocEntry IN ({placeholders})
ORDER BY T1.DocEntry, T1.LineNum
"""

UPSERT_ORDER = """
INSERT INTO orders
    (doc_entry, doc_num, card_code, card_name, doc_date, doc_due_date, doc_total, currency,
     status, sap_updated_at, synced_at, created_at, updated_at)
VALUES
    (%(doc_entry)s, %(doc_num)s, %(card_code)s, %(card_name)s, %(doc_date)s, %(doc_due_date)s,
     %(doc_total)s, %(currency)s, %(status)s, %(updated)s, NOW(), NOW(), NOW())
ON DUPLICATE KEY UPDATE
    doc_num        = VALUES(doc_num),
    card_code      = VALUES(card_code),
    card_name      = VALUES(card_name),
    doc_date       = VALUES(doc_date),
    doc_due_date   = VALUES(doc_due_date),
    doc_total      = VALUES(doc_total),
    currency       = VALUES(currency),
    status         = VALUES(status),
    sap_updated_at = VALUES(sap_updated_at),
    synced_at      = NOW(),
    updated_at     = NOW()
"""

UPSERT_LINE = """
INSERT INTO order_lines
    (order_id, line_num, item_code, description, quantity, price, line_total, created_at, updated_at)
VALUES
    (%(order_id)s, %(line_num)s, %(item_code)s, %(description)s, %(quantity)s, %(price)s, %(line_total)s, NOW(), NOW())
ON DUPLICATE KEY UPDATE
    item_code   = VALUES(item_code),
    description = VALUES(description),
    quantity    = VALUES(quantity),
    price       = VALUES(price),
    line_total  = VALUES(line_total),
    updated_at  = NOW()
"""


def order_status(row: dict) -> str:
    if row["CANCELED"] == "Y":
        return "cancelled"
    return "closed" if row["DocStatus"] == "C" else "open"


def map_order(row: dict) -> dict:
    return {
        "doc_entry": int(row["DocEntry"]),
        "doc_num": int(row["DocNum"]),
        "card_code": row["CardCode"],
        "card_name": row["CardName"] or row["CardCode"],
        "doc_date": row["DocDate"],
        "doc_due_date": row["DocDueDate"],
        "doc_total": float(row["DocTotal"] or 0),
        "currency": (row["DocCur"] or "THB")[:3],
        "status": order_status(row),
        "updated": to_datetime(row["UpdateDate"]),
    }


def map_line(row: dict, order_id: int) -> dict:
    return {
        "order_id": order_id,
        "line_num": int(row["LineNum"]),
        "item_code": row["ItemCode"] or "",
        "description": (row["Dscription"] or "")[:255],
        "quantity": float(row["Quantity"] or 0),
        "price": float(row["Price"] or 0),
        "line_total": float(row["LineTotal"] or 0),
    }


def save_order(web, order: dict, lines: list[dict]) -> None:
    """หัว + รายการใน transaction เดียว: ไม่มีวันเห็นออเดอร์ที่มีรายการครึ่งๆ กลางๆ"""
    with transaction(web) as cur:
        cur.execute(UPSERT_ORDER, order)
        cur.execute("SELECT id FROM orders WHERE doc_entry = %s", (order["doc_entry"],))
        order_id = cur.fetchone()["id"]

        mapped = [map_line(l, order_id) for l in lines]
        if mapped:
            cur.executemany(UPSERT_LINE, mapped)

        # รายการที่ถูกลบใน SAP → ลบออกจากเว็บด้วย
        keep = [m["line_num"] for m in mapped] or [-1]
        cur.execute(
            f"DELETE FROM order_lines WHERE order_id = %s AND line_num NOT IN ({', '.join(['%s'] * len(keep))})",
            (order_id, *keep),
        )


def sync_orders(sap, web, since: datetime, dry_run: bool) -> JobResult:
    result = JobResult("orders")
    offset = 0
    while True:
        headers = with_retry(lambda: sap_rows(sap, SQL_ORDERS, (since.date(), offset, BATCH_SIZE)), "อ่าน ORDR")
        if not headers:
            break
        result.read += len(headers)

        # ดึงรายการของทั้ง batch ในครั้งเดียว (เลี่ยง N+1 query) แบ่งชุดละ 1000 ตามข้อจำกัด parameter ของ SQL Server
        lines_by_doc: dict[int, list[dict]] = {}
        for part in chunks([h["DocEntry"] for h in headers], 1000):
            sql = SQL_LINES.format(placeholders=", ".join("?" * len(part)))
            for line in with_retry(lambda: sap_rows(sap, sql, part), "อ่าน RDR1"):
                lines_by_doc.setdefault(int(line["DocEntry"]), []).append(line)

        for header in headers:
            order = map_order(header)
            if dry_run:
                continue
            try:
                save_order(web, order, lines_by_doc.get(order["doc_entry"], []))
                result.written += 1
            except Exception as exc:  # noqa: BLE001
                # fail แค่ใบนี้ (rollback แล้ว) ใบอื่นทำต่อ
                log.error("ออเดอร์ DocEntry=%s: %s", order["doc_entry"], exc)
                result.failed.append(f"DocEntry {order['doc_entry']}")

        log.info("orders: offset %d → %d ใบ", offset, len(headers))
        offset += BATCH_SIZE
    return result


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #
def to_datetime(value) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    if isinstance(value, date):
        return datetime(value.year, value.month, value.day)
    return datetime.fromisoformat(str(value))


def alert(message: str) -> None:
    url = os.getenv("ALERT_WEBHOOK_URL")
    if not url:
        return
    try:
        import requests

        requests.post(url, json={"text": f"[SAP Sync] {message}"}, timeout=10)
    except Exception as exc:  # noqa: BLE001 - การแจ้งเตือนพังต้องไม่ทำให้ job พัง
        log.warning("ส่งแจ้งเตือนไม่สำเร็จ: %s", exc)


JOBS: dict[str, Callable[..., JobResult]] = {"items": sync_items, "orders": sync_orders}


def run(job_names: list[str], full: bool, dry_run: bool) -> int:
    sap = connect_sap()
    web = connect_web()
    exit_code = 0
    try:
        for name in job_names:
            started = datetime.now()  # watermark ใหม่ = เวลาที่เริ่ม (ไม่ใช่เวลาจบ) กันข้อมูลที่แก้ระหว่างรันหลุด
            since = EPOCH if full else get_watermark(web, name)
            log.info("▶ %s: ดึงข้อมูลที่ UpdateDate >= %s%s", name, since.date(), " (dry-run)" if dry_run else "")

            try:
                result = JOBS[name](sap, web, since, dry_run)
            except Exception as exc:  # noqa: BLE001
                log.exception("%s ล้มเหลวทั้ง job", name)
                if not dry_run:
                    save_state(web, name, "error", str(exc), None)
                alert(f"{name} ล้มเหลว: {exc}")
                exit_code = 1
                continue

            log.info("■ %s: %s", name, result.summary())
            if dry_run:
                continue
            if result.ok:
                save_state(web, name, "ok", result.summary(), started)
            else:
                # มีบาง record fail → ไม่ขยับ watermark รอบหน้าจะลองช่วงเดิมอีก (upsert ทำให้ไม่ซ้ำ)
                save_state(web, name, "error", result.summary(), None)
                alert(f"{name}: {result.summary()}")
                exit_code = 1
    finally:
        sap.close()
        web.close()
    return exit_code


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync SAP B1 → Web App MySQL")
    parser.add_argument("--job", choices=[*JOBS, "all"], default="all")
    parser.add_argument("--full", action="store_true", help="ไม่ใช้ watermark ดึงทั้งหมด")
    parser.add_argument("--dry-run", action="store_true", help="อ่านอย่างเดียว ไม่เขียน MySQL")
    parser.add_argument("-v", "--verbose", action="store_true")
    args = parser.parse_args()

    setup_logging(args.verbose)
    jobs = list(JOBS) if args.job == "all" else [args.job]
    sys.exit(run(jobs, args.full, args.dry_run))


if __name__ == "__main__":
    main()
