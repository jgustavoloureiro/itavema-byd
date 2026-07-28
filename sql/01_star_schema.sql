CREATE SCHEMA IF NOT EXISTS dim;
CREATE SCHEMA IF NOT EXISTS fact;

CREATE TABLE dim.store (
    store_key BIGINT PRIMARY KEY,
    store_id VARCHAR UNIQUE NOT NULL,
    store_name VARCHAR NOT NULL,
    state CHAR(2) NOT NULL,
    city VARCHAR NOT NULL,
    district VARCHAR,
    brand VARCHAR NOT NULL,
    unit_type VARCHAR,
    valid_from DATE NOT NULL,
    valid_to DATE,
    is_current BOOLEAN NOT NULL
);

CREATE TABLE dim.vehicle (
    vehicle_key BIGINT PRIMARY KEY,
    brand VARCHAR NOT NULL,
    model VARCHAR NOT NULL,
    segment VARCHAR,
    powertrain VARCHAR,
    reference_price_brl DECIMAL(18,2)
);

CREATE TABLE dim.customer (
    customer_key BIGINT PRIMARY KEY,
    customer_id VARCHAR UNIQUE NOT NULL,
    state CHAR(2),
    city VARCHAR,
    age_band VARCHAR,
    customer_type VARCHAR,
    consent_marketing BOOLEAN,
    lgpd_classification VARCHAR DEFAULT 'PESSOAL'
);

CREATE TABLE fact.sales (
    sale_key BIGINT PRIMARY KEY,
    sale_id VARCHAR UNIQUE NOT NULL,
    sale_date DATE NOT NULL,
    store_key BIGINT NOT NULL REFERENCES dim.store(store_key),
    vehicle_key BIGINT NOT NULL REFERENCES dim.vehicle(vehicle_key),
    customer_key BIGINT REFERENCES dim.customer(customer_key),
    channel VARCHAR,
    gross_revenue_brl DECIMAL(18,2),
    vehicle_cost_brl DECIMAL(18,2),
    gross_margin_brl DECIMAL(18,2),
    discount_pct DECIMAL(9,4),
    days_in_stock INTEGER,
    delivery_days INTEGER,
    nps INTEGER
);

CREATE TABLE fact.leads (
    lead_key BIGINT PRIMARY KEY,
    lead_id VARCHAR UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL,
    store_key BIGINT NOT NULL REFERENCES dim.store(store_key),
    channel VARCHAR,
    response_minutes INTEGER,
    contacted BOOLEAN,
    qualified BOOLEAN,
    test_drive BOOLEAN,
    converted BOOLEAN,
    sale_key BIGINT REFERENCES fact.sales(sale_key),
    lost_reason VARCHAR
);
