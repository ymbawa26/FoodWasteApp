import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os

def generate_synthetic_data(num_samples=2000):
    np.random.seed(42)
    
    # Features
    temperature_c = np.random.uniform(10, 38, num_samples) # 10 to 38 deg C
    meals_served = np.random.randint(200, 1500, num_samples)
    day_of_week = np.random.randint(0, 7, num_samples) # 0=Mon, 6=Sun
    special_event = np.random.choice([0, 1], size=num_samples, p=[0.9, 0.1])
    
    # Formulate Waste Logics
    # Base waste: ~0.15 kg per meal
    # Weekend (5, 6) usually has slightly more waste per meal due to buffet-style changes
    # High temp increases spoilage risk (extra waste)
    # Special events lead to massive over-preparation
    
    base_waste = meals_served * 0.12
    weekend_factor = np.where(day_of_week >= 5, base_waste * 0.2, 0)
    spoilage = np.where(temperature_c > 30, (temperature_c - 30) * 2, 0)
    event_waste = special_event * meals_served * 0.08
    
    noise = np.random.normal(0, 5, num_samples) # random fluctuation
    
    food_waste_kg = base_waste + weekend_factor + spoilage + event_waste + noise
    food_waste_kg = np.maximum(food_waste_kg, 5.0) # minimum waste boundary
    
    df = pd.DataFrame({
        'temperature_c': temperature_c,
        'meals_served': meals_served,
        'day_of_week': day_of_week,
        'special_event': special_event,
        'food_waste_kg': food_waste_kg
    })
    
    return df

def main():
    print("Generating synthetic food waste data...")
    df = generate_synthetic_data(num_samples=3000)
    
    # Save a slice for frontend analytics
    historical_data_path = os.path.join(os.path.dirname(__file__), "historical_waste.csv")
    df.tail(100).to_csv(historical_data_path, index=False)
    print(f"Saved historical analytics data to {historical_data_path}")
    
    X = df[['temperature_c', 'meals_served', 'day_of_week', 'special_event']]
    y = df['food_waste_kg']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Neural Network (MLPRegressor)...")
    # Using a pipeline that scales data first
    pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('mlp', MLPRegressor(hidden_layer_sizes=(64, 32),
                             activation='relu',
                             max_iter=1000,
                             random_state=42))
    ])
    
    pipeline.fit(X_train, y_train)
    
    predictions = pipeline.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    r2 = r2_score(y_test, predictions)
    
    print(f"Neural Net Performance:")
    print(f"- Mean Absolute Error: {mae:.2f} kg")
    print(f"- R^2 Score: {r2:.3f}")
    
    model_path = os.path.join(os.path.dirname(__file__), "model.joblib")
    joblib.dump(pipeline, model_path)
    print(f"Exported trained pipeline to {model_path}")

if __name__ == "__main__":
    main()
