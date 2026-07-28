from pathlib import Path
import duckdb

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
CURATED = ROOT / "data" / "curated"
DB = ROOT / "data" / "itavema_demo.duckdb"

def run() -> None:
    con = duckdb.connect(str(DB))
    con.execute("CREATE SCHEMA IF NOT EXISTS raw")
    con.execute("CREATE SCHEMA IF NOT EXISTS gold")

    files = {
        "dim_store": "dim_store.csv",
        "dim_vehicle": "dim_vehicle.csv",
        "dim_customer": "dim_customer.csv",
        "fact_sales": "fact_sales.csv",
        "fact_leads": "fact_leads.csv",
        "fact_inventory_monthly": "fact_inventory_monthly.csv",
        "fact_service_orders": "fact_service_orders.csv",
        "fact_marketing_monthly": "fact_marketing_monthly.csv",
        "fact_workforce_monthly": "fact_workforce_monthly.csv",
    }
    for table, filename in files.items():
        path = (RAW / filename).as_posix()
        con.execute(
            f"CREATE OR REPLACE TABLE raw.{table} AS "
            f"SELECT * FROM read_csv_auto('{path}', header=true)"
        )

    con.execute("""
        CREATE OR REPLACE TABLE gold.sales_store_month AS
        SELECT
            date_trunc('month', CAST(sale_date AS DATE)) AS month,
            store_id,
            brand,
            count(*) AS units_sold,
            sum(gross_revenue_brl) AS vehicle_revenue_brl,
            sum(gross_margin_brl) AS gross_margin_brl,
            sum(gross_margin_brl) / nullif(sum(gross_revenue_brl), 0) AS gross_margin_pct,
            avg(days_in_stock) AS avg_days_in_stock,
            avg(nps) AS sales_nps
        FROM raw.fact_sales
        GROUP BY 1,2,3
    """)

    con.execute("""
        CREATE OR REPLACE TABLE gold.lead_funnel_store_month AS
        SELECT
            date_trunc('month', CAST(created_date AS DATE)) AS month,
            store_id,
            brand,
            count(*) AS leads,
            sum(contacted) AS contacted,
            sum(qualified) AS qualified,
            sum(test_drive) AS test_drives,
            sum(converted) AS converted,
            sum(converted) / nullif(count(*), 0) AS conversion_pct,
            avg(response_minutes) AS avg_response_minutes
        FROM raw.fact_leads
        GROUP BY 1,2,3
    """)

    print(f"Pipeline concluído: {DB}")
    con.close()

if __name__ == "__main__":
    run()
