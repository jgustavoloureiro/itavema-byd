# Arquitetura de Dados

## Princípios

- Produto de dados por domínio, com contratos e owners claros.
- Dados sensíveis minimizados, pseudonimizados e acessados por necessidade.
- Camada semântica única para evitar KPIs divergentes.
- Processamento incremental e idempotente.
- Observabilidade de volume, atraso, schema, qualidade e custo.
- Portabilidade: execução local com DuckDB e mapeamento para Azure, AWS ou GCP.

## Fluxo lógico

```mermaid
flowchart LR
  A[DMS / ERP / CRM / Sites / WhatsApp / Oficina / Peças / Transportadora] --> B[Ingestão batch, API, CDC e eventos]
  B --> C[Bronze: dados brutos e imutáveis]
  C --> D[Silver: padronização, qualidade, MDM e LGPD]
  D --> E[Gold: vendas, estoque, cliente, pós-venda, finanças e pessoas]
  E --> F[Power BI / Looker / APIs / Ciência de Dados]
  E --> G[Feature Store]
  G --> H[Lead scoring, forecast, churn, pricing e recomendação]
  H --> I[CRM / campanhas / reposição / transferência de estoque]
```

## Mapeamento tecnológico

| Capacidade | Local/Portfólio | Azure/Fabric | AWS | GCP |
|---|---|---|---|---|
| Armazenamento | CSV/Parquet/MinIO | OneLake/ADLS | S3 | GCS |
| Processamento | Python/DuckDB | Fabric/Databricks | Glue/EMR | Dataflow/Dataproc |
| Warehouse | DuckDB/Postgres | Fabric Warehouse/Synapse | Redshift/Athena | BigQuery |
| Orquestração | Airflow | Data Factory/Fabric Pipelines | MWAA/Step Functions | Composer |
| Transformação | dbt | dbt | dbt | dbt |
| BI | HTML/Power BI | Power BI | QuickSight/Power BI | Looker |
| Catálogo | OpenMetadata | Purview | Glue Catalog/Lake Formation | Dataplex |
