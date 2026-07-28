select
    date_trunc('month', sale_date) as month,
    store_id,
    brand,
    count(*) as units_sold,
    sum(gross_revenue_brl) as revenue_brl,
    sum(gross_margin_brl) as gross_margin_brl,
    sum(gross_margin_brl) / nullif(sum(gross_revenue_brl), 0) as gross_margin_pct,
    avg(days_in_stock) as avg_days_in_stock,
    avg(nps) as nps
from {{ ref('stg_sales') }}
group by 1,2,3
