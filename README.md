# Neural Food Waste Predictor

An end-to-end Machine Learning web application designed to predict and analyze daily food waste generation based on environmental and operational variables.

## Tech Stack
* **Frontend**: React, TypeScript, Vite, Recharts, Lucide-React
* **Styling**: Vanilla CSS (Custom modern Dark Mode Glassmorphism)
* **Backend**: Python, FastAPI, Uvicorn
* **Machine Learning**: `scikit-learn` (Artificial Neural Network - `MLPRegressor`), `numpy`, `pandas`

## Why this Project?
Food waste is a major global and economic issue, especially in large cafeterias, hospitals, and restaurants. By integrating real-time predictive analytics, we can preemptively adjust meal volumes based on weather variants, day-of-week cyclicality, and special events.

This app features:
1. **Historical Data Analytics**: A generated pipeline simulating real-world metrics, visualized seamlessly on the client.
2. **Artificial Neural Network**: A Multi-Layer Perceptron trained to find non-linear relationships in the features.
3. **Live Inference Engine**: Tweak the sliders on the dashboard to immediately see predicted waste generation in kg via FastAPI back-end.

## Getting Started

### 1. Backend (Python/ML)
Navigate to the `backend` folder and start the API:
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python train_model.py # Run the data generation and ML training pipeline
uvicorn main:app --reload
```

### 2. Frontend (React)
Navigate to the `frontend` folder and start Vite:
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` to interact with the dashboard.
