#!/usr/bin/env python3
"""
ตัวอย่างการ "เขียน" ข้อมูลเข้า SAP Business One ผ่าน Service Layer (REST/OData)

กฎสำคัญของ SAP B1: ห้าม INSERT/UPDATE ลงฐานข้อมูล SQL Server ตรงๆ
(ข้าม business logic, ไม่อัปเดตตารางที่เกี่ยวข้อง และผิดเงื่อนไข support ของ SAP)
→ อ่านจาก DB ได้ (sync_sap.py)   เขียนต้องผ่าน Service Layer (ไฟล์นี้)

  python service_layer.py --card C0001 --item PK-PL-005 --qty 10 --price 1450
"""
from __future__ import annotations

import argparse
import json
import os
from datetime import date, timedelta
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")


class ServiceLayer:
    def __init__(self) -> None:
        self.base = os.environ["SL_BASE_URL"].rstrip("/")
        self.session = requests.Session()
        # Service Layer ส่วนใหญ่ใช้ self-signed cert ในเครือข่ายภายใน
        self.session.verify = os.getenv("SL_VERIFY_SSL", "true").lower() == "true"

    def __enter__(self) -> "ServiceLayer":
        # Login ได้ cookie B1SESSION (+ ROUTEID) เก็บใน session อัตโนมัติ
        res = self.session.post(
            f"{self.base}/Login",
            json={
                "CompanyDB": os.environ["SL_COMPANY_DB"],
                "UserName": os.environ["SL_USER"],
                "Password": os.environ["SL_PASSWORD"],
            },
            timeout=30,
        )
        self._raise(res)
        return self

    def __exit__(self, *exc) -> None:
        try:
            self.session.post(f"{self.base}/Logout", timeout=10)
        finally:
            self.session.close()

    def create_sales_order(self, card_code: str, lines: list[dict], due: date | None = None) -> dict:
        payload = {
            "CardCode": card_code,
            "DocDueDate": (due or date.today() + timedelta(days=7)).isoformat(),
            "Comments": "Created from KlangPro web",
            "DocumentLines": [
                {"ItemCode": l["item_code"], "Quantity": l["quantity"], "UnitPrice": l["price"]} for l in lines
            ],
        }
        res = self.session.post(f"{self.base}/Orders", json=payload, timeout=60)
        self._raise(res)
        return res.json()  # มี DocEntry, DocNum ที่ SAP สร้างให้

    @staticmethod
    def _raise(res: requests.Response) -> None:
        if res.ok:
            return
        try:
            msg = res.json()["error"]["message"]["value"]  # รูปแบบ error ของ Service Layer
        except (ValueError, KeyError, TypeError):
            msg = res.text[:500]
        raise RuntimeError(f"Service Layer {res.status_code}: {msg}")


def main() -> None:
    p = argparse.ArgumentParser(description="สร้าง Sales Order ใน SAP B1 ผ่าน Service Layer")
    p.add_argument("--card", required=True, help="CardCode ลูกค้า")
    p.add_argument("--item", required=True, help="ItemCode")
    p.add_argument("--qty", type=float, required=True)
    p.add_argument("--price", type=float, required=True)
    a = p.parse_args()

    with ServiceLayer() as sl:
        doc = sl.create_sales_order(a.card, [{"item_code": a.item, "quantity": a.qty, "price": a.price}])
    print(json.dumps({"DocEntry": doc.get("DocEntry"), "DocNum": doc.get("DocNum")}, ensure_ascii=False))
    # ใบที่สร้างจะถูกดึงกลับมาที่เว็บเองในรอบ sync ถัดไป (sync_sap.py --job orders)


if __name__ == "__main__":
    main()
