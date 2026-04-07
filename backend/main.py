from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import os

app = FastAPI(title="Food Waste Predictor API")

# Setup CORS to allow React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained Model
base_dir = os.path.dirname(__file__)
model_path = os.path.join(base_dir, "model.joblib")
historical_data_path = os.path.join(base_dir, "historical_waste.csv")

try:
    model = joblib.load(model_path)
except Exception as e:
    print(f"Warning: Could not load model.joblib. {e}")
    model = None

# Input schemas
class PredictionRequest(BaseModel):
    temperature_c: float
    meals_served: int
    day_of_week: int
    special_event: int

class PredictionResponse(BaseModel):
    predicted_waste_kg: float

@app.get("/")
def read_root():
    return {"message": "Welcome to the Food Waste AI Predictor"}

@app.post("/predict", response_model=PredictionResponse)
def predict_waste(req: PredictionRequest):
    if not model:
        raise HTTPException(status_code=500, detail="Model is not loaded.")
    
    # Needs to match the pipeline input pandas dataframe formatting exactly
    input_df = pd.DataFrame([{
        "temperature_c": req.temperature_c,
        "meals_served": req.meals_served,
        "day_of_week": req.day_of_week,
        "special_event": req.special_event
    }])
    
    # MLPRegressor predict returns a 1D array
    prediction = model.predict(input_df)[0]
    
    # Ensure no negative predictions theoretically (even if our synthetic data capped it at 5)
    predicted_waste_kg = max(prediction, 0.0)
    
    return {"predicted_waste_kg": round(predicted_waste_kg, 2)}

@app.get("/analytics")
def get_analytics():
    """Returns historical data snapshot for frontend analytical charts"""
    if not os.path.exists(historical_data_path):
        raise HTTPException(status_code=404, detail="Historical data not found")
        
    df = pd.read_csv(historical_data_path)
    # Convert 'special_event' to explicit boolean text for charts if desired, or let frontend handle
    records = df.to_dict(orient="records")
    return records
