with source as (
    select * from read_csv_auto('../data/raw/fact_sales.csv', header=true)
)
select
    sale_id,
    cast(sale_date as date) as sale_date,
    store_id,
    brand,
    model,
    channel,
    cast(gross_revenue_brl as double) as gross_revenue_brl,
    cast(gross_margin_brl as double) as gross_margin_brl,
    cast(days_in_stock as integer) as days_in_stock,
    cast(nps as integer) as nps
from source
