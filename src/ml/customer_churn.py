from pathlib import Path
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

ROOT = Path(__file__).resolve().parents[2]
sales = pd.read_csv(ROOT / "data/raw/fact_sales.csv", parse_dates=["sale_date"])
service = pd.read_csv(ROOT / "data/raw/fact_service_orders.csv", parse_dates=["opened_date"])

last_sale = sales.groupby("customer_id").agg(
    last_sale=("sale_date", "max"),
    purchases=("sale_id", "count"),
    avg_ticket=("gross_revenue_brl", "mean"),
    avg_nps=("nps", "mean"),
).reset_index()

last_service = service.groupby("customer_id").agg(
    last_service=("opened_date", "max"),
    service_orders=("service_order_id", "count"),
    comeback_rate=("comeback_30d", "mean"),
).reset_index()

df = last_sale.merge(last_service, on="customer_id", how="left").fillna({
    "service_orders": 0, "comeback_rate": 0
})
reference = max(sales["sale_date"].max(), service["opened_date"].max())
df["days_since_sale"] = (reference - df["last_sale"]).dt.days
df["days_since_service"] = (reference - df["last_service"]).dt.days.fillna(999)
df["churn_demo"] = ((df["days_since_sale"] > 420) & (df["days_since_service"] > 300)).astype(int)

features = ["purchases", "avg_ticket", "avg_nps", "service_orders", "comeback_rate",
            "days_since_sale", "days_since_service"]
X_train, X_test, y_train, y_test = train_test_split(
    df[features], df["churn_demo"], test_size=0.25, random_state=42, stratify=df["churn_demo"]
)
model = RandomForestClassifier(n_estimators=250, max_depth=8, class_weight="balanced", random_state=42)
model.fit(X_train, y_train)
print("ROC AUC:", round(roc_auc_score(y_test, model.predict_proba(X_test)[:, 1]), 3))
