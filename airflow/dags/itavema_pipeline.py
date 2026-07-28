from datetime import datetime
from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG(
    dag_id="itavema_mobility_daily",
    start_date=datetime(2026, 1, 1),
    schedule="0 6 * * *",
    catchup=False,
    tags=["itavema", "automotive", "lakehouse"],
) as dag:
    ingest = BashOperator(
        task_id="ingest_sources",
        bash_command="python /opt/project/src/etl/run_pipeline.py",
    )
    dbt_test = BashOperator(
        task_id="dbt_test",
        bash_command="cd /opt/project/dbt && dbt test",
    )
    dbt_run = BashOperator(
        task_id="dbt_run",
        bash_command="cd /opt/project/dbt && dbt run",
    )
    quality_gate = BashOperator(
        task_id="quality_gate",
        bash_command="pytest /opt/project/tests",
    )
    ingest >> dbt_test >> dbt_run >> quality_gate
