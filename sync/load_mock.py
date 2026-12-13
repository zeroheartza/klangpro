#!/usr/bin/env python3
"""
โหลด mock_sap.sql เข้า SQL Server โดยไม่ต้องมี sqlcmd (ใช้ python-tds)

  python load_mock.py --password "<sa password>" [--host 127.0.0.1 --port 1433 --user sa]
"""
import argparse
import re
import sys
from pathlib import Path

import pytds


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--port", type=int, default=1433)
    p.add_argument("--user", default="sa")
    p.add_argument("--password", required=True)
    a = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    script = (Path(__file__).parent / "mock_sap.sql").read_text(encoding="utf-8")
    # แยก batch ด้วยบรรทัด GO แบบเดียวกับ sqlcmd
    batches = [b.strip() for b in re.split(r"^\s*GO\s*$", script, flags=re.MULTILINE | re.IGNORECASE) if b.strip()]

    with pytds.connect(server=a.host, port=a.port, user=a.user, password=a.password, database="master", autocommit=True) as conn:
        with conn.cursor() as cur:
            for i, batch in enumerate(batches, 1):
                cur.execute(batch)
                print(f"batch {i}/{len(batches)} OK")
    print("โหลด mock SAP เรียบร้อย")


if __name__ == "__main__":
    main()
