-- 1. Ranking de lojas por receita, margem, conversão e NPS
SELECT
    store_name,
    brand,
    state,
    city,
    total_revenue_brl,
    gross_margin_pct,
    conversion_pct,
    sales_nps,
    estimated_ebitda_brl
FROM read_csv_auto('data/curated/mart_store_kpis.csv')
ORDER BY estimated_ebitda_brl DESC;

-- 2. Estoque crítico por marca/modelo
SELECT
    brand,
    model,
    SUM(units_on_hand) AS stock_units,
    SUM(aging_60_plus_units) AS aging_60_plus,
    ROUND(SUM(aging_60_plus_units) / NULLIF(SUM(units_on_hand), 0), 4) AS aging_pct,
    SUM(stock_value_brl) AS capital_employed
FROM read_csv_auto('data/raw/fact_inventory_monthly.csv')
WHERE snapshot_month = (SELECT MAX(snapshot_month) FROM read_csv_auto('data/raw/fact_inventory_monthly.csv'))
GROUP BY 1,2
ORDER BY capital_employed DESC;

-- 3. Impacto do SLA de resposta na conversão
SELECT
    CASE
        WHEN response_minutes <= 15 THEN 'Até 15 min'
        WHEN response_minutes <= 30 THEN '16-30 min'
        WHEN response_minutes <= 120 THEN '31-120 min'
        ELSE 'Acima de 120 min'
    END AS response_band,
    COUNT(*) AS leads,
    AVG(converted) AS conversion_pct
FROM read_csv_auto('data/raw/fact_leads.csv')
GROUP BY 1
ORDER BY MIN(response_minutes);
