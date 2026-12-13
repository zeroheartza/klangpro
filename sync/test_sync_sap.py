"""pytest: ทดสอบ logic การ map ข้อมูล (ไม่ต้องต่อ DB จริง)   รัน: pytest -q"""
from datetime import date, datetime

import pytest

import sync_sap


def test_slugify():
    assert sync_sap.slugify("PK-AB-001") == "pk-ab-001"
    assert sync_sap.slugify("A 1/2") == "a-1-2"


@pytest.mark.parametrize(
    "canceled,status,expected",
    [("Y", "O", "cancelled"), ("N", "C", "closed"), ("N", "O", "open")],
)
def test_order_status(canceled, status, expected):
    assert sync_sap.order_status({"CANCELED": canceled, "DocStatus": status}) == expected


def test_map_item_inactive_when_frozen():
    row = {
        "ItemCode": " PK-01 ", "ItemName": "พาเลท", "FrgnName": "", "ItmsGrpCod": 103,
        "OnHand": None, "validFor": "Y", "frozenFor": "Y", "UpdateDate": date(2026, 1, 2),
    }
    item = sync_sap.map_item(row)
    assert item["sku"] == "PK-01"
    assert item["name_en"] is None
    assert item["stock"] == 0
    assert item["active"] == 0
    assert item["updated"] == datetime(2026, 1, 2)


def test_map_line_truncates_description():
    line = sync_sap.map_line(
        {"LineNum": 0, "ItemCode": "X", "Dscription": "a" * 300, "Quantity": 2, "Price": 10, "LineTotal": 20},
        order_id=7,
    )
    assert line["order_id"] == 7
    assert len(line["description"]) == 255


def test_with_retry_eventually_succeeds(monkeypatch):
    monkeypatch.setattr(sync_sap.time, "sleep", lambda s: None)
    calls = {"n": 0}

    def flaky():
        calls["n"] += 1
        if calls["n"] < 3:
            raise ConnectionError("temporary")
        return "ok"

    assert sync_sap.with_retry(flaky, "test", retries=3) == "ok"
    assert calls["n"] == 3


def test_with_retry_gives_up(monkeypatch):
    monkeypatch.setattr(sync_sap.time, "sleep", lambda s: None)
    with pytest.raises(ConnectionError):
        sync_sap.with_retry(lambda: (_ for _ in ()).throw(ConnectionError("down")), "test", retries=2)
