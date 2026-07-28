from pathlib import Path
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_percentage_error

ROOT = Path(__file__).resolve().parents[2]
df = pd.read_csv(ROOT / "data/curated/mart_store_month.csv", parse_dates=["month"])
df = df.sort_values(["store_id", "month"])
df["month_number"] = df["month"].dt.month
df["trend"] = (df["month"].dt.year - df["month"].dt.year.min()) * 12 + df["month"].dt.month
df["lag_1"] = df.groupby("store_id")["units_sold"].shift(1)
df["lag_2"] = df.groupby("store_id")["units_sold"].shift(2)
df["rolling_3"] = (
    df.groupby("store_id")["units_sold"]
      .shift(1)
      .rolling(3)
      .mean()
      .reset_index(level=0, drop=True)
)
df = pd.get_dummies(df.dropna(), columns=["brand", "state"], drop_first=False)

features = [c for c in df.columns if c.startswith(("brand_", "state_"))] + [
    "month_number", "trend", "lag_1", "lag_2", "rolling_3"
]
cutoff = df["month"].max() - pd.offsets.MonthBegin(3)
train = df[df["month"] < cutoff]
test = df[df["month"] >= cutoff]

model = HistGradientBoostingRegressor(max_depth=5, learning_rate=0.07, random_state=42)
model.fit(train[features], train["units_sold"])
pred = model.predict(test[features])
print("MAPE:", round(mean_absolute_percentage_error(test["units_sold"], pred), 3))
