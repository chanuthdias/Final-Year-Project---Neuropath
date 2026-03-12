import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
import joblib
# Fake training data (replace with your synthetic data later)
# 1000 samples, 30 questions (1–5), 5 neurotype scores (0–100)
X = np.random.randint(1, 6, size=(1000, 30)) # quiz answers
y = np.random.randint(0, 101, size=(1000, 5)) # neurotype scores (ASD, ADHD, etc.)
# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
# Train model
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)
# Save model
joblib.dump(model, 'neurotype_model.pkl')
print("Model trained and saved as neurotype_model.pkl")