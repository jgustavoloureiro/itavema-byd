from pathlib import Path
import csv

ROOT = Path(__file__).resolve().parents[1]

def read_csv(name):
    with (ROOT / "data/raw" / name).open(encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))

def test_sales_unique_and_positive():
    rows = read_csv("fact_sales.csv")
    ids = [r["sale_id"] for r in rows]
    assert len(ids) == len(set(ids))
    assert all(float(r["gross_revenue_brl"]) > 0 for r in rows)
    assert all(float(r["gross_margin_brl"]) > 0 for r in rows)

def test_lead_conversion_integrity():
    rows = read_csv("fact_leads.csv")
    for r in rows:
        if int(r["converted"]) == 1:
            assert r["sale_id"]

def test_store_dimension_has_two_states():
    rows = read_csv("dim_store.csv")
    assert {r["state"] for r in rows} == {"RJ", "SP"}
