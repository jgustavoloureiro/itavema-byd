install:
	python -m pip install -r requirements.txt
pipeline:
	python src/etl/run_pipeline.py
test:
	pytest
ml-leads:
	python src/ml/train_lead_scoring.py
ml-forecast:
	python src/ml/forecast_demand.py
