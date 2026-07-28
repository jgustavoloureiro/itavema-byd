from pathlib import Path
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[2]
df = pd.read_csv(ROOT / "data/raw/fact_leads.csv")

features = ["brand", "channel", "model_interest", "response_minutes", "contacted", "qualified", "test_drive"]
target = "converted"
X = df[features]
y = df[target]

categorical = ["brand", "channel", "model_interest"]
numeric = ["response_minutes", "contacted", "qualified", "test_drive"]

prep = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),
    ("num", StandardScaler(), numeric),
])
model = Pipeline([
    ("prep", prep),
    ("clf", LogisticRegression(max_iter=1000, class_weight="balanced")),
])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)
model.fit(X_train, y_train)
proba = model.predict_proba(X_test)[:, 1]
pred = (proba >= 0.5).astype(int)

print("ROC AUC:", round(roc_auc_score(y_test, proba), 3))
print(classification_report(y_test, pred))
joblib.dump(model, ROOT / "data/lead_scoring_model.joblib")
