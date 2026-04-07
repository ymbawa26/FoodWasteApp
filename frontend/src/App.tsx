import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Leaf, Activity, Beaker, Network } from 'lucide-react';

export default function App() {
  const [temperature, setTemperature] = useState(25);
  const [mealsServed, setMealsServed] = useState(500);
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [specialEvent, setSpecialEvent] = useState(0);
  
  const [prediction, setPrediction] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch initial analytics
  useEffect(() => {
    fetch('http://localhost:8000/analytics')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          // just taking the last 20 for a clean chart
          setAnalytics(data.slice(-20)); 
        }
      })
      .catch(console.error);
  }, []);

  // Fetch prediction whenever inputs change
  useEffect(() => {
    const fetchPrediction = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8000/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            temperature_c: temperature,
            meals_served: mealsServed,
            day_of_week: dayOfWeek,
            special_event: specialEvent
          })
        });
        const data = await res.json();
        setPrediction(data.predicted_waste_kg);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    const debounce = setTimeout(fetchPrediction, 300);
    return () => clearTimeout(debounce);
  }, [temperature, mealsServed, dayOfWeek, specialEvent]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">Day Index: {label}</p>
          <p className="value">Waste: {payload[0].value.toFixed(2)} kg</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="dashboard-container">
      <header className="header">
        <div>
          <h1>Neural Waste Predictor</h1>
          <p>Real-time machine learning analytics for footprint reduction.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
          <Activity size={24} />
          <Network size={24} color="var(--accent-primary)"/>
        </div>
      </header>

      <div className="grid-layout">
        <div className="charts-section" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="card">
            <div className="card-header">
              <Activity size={20} color="var(--accent-secondary)" />
              Historical Analytics (Last 20 Days)
            </div>
            {analytics.length > 0 ? (
              <div style={{ width: '100%', height: 350 }}>
                <ResponsiveContainer>
                  <LineChart data={analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day_of_week" stroke="var(--text-secondary)" tickFormatter={(val) => days[val].slice(0,3)} />
                    <YAxis stroke="var(--text-secondary)" />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="food_waste_kg" stroke="var(--accent-primary)" strokeWidth={3} dot={{ fill: 'var(--accent-primary)', r: 4 }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p>Loading analytics data...</p>
              </div>
            )}
          </div>
          
          <div className="card">
              <div className="card-header">
              <Beaker size={20} color="var(--success)" />
              Model Insights
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              Our Artificial Neural Network (`scikit-learn` MLPRegressor) predicts food waste output primarily based on temperature variances, meal volume, and weekend cyclical dynamics. The dataset is generated continuously based on live cafeteria logs.
            </p>
          </div>

        </div>

        <div className="predictor-section">
          <div className="card">
            <div className="card-header">
              <Leaf size={20} color="var(--success)" />
              Live Prediction Engine
            </div>
            
            <div className="form-group">
              <label>
                Temperature (°C)
                <span className="value-display">{temperature}°C</span>
              </label>
              <input 
                type="range" 
                min="0" max="40" 
                value={temperature} 
                onChange={(e) => setTemperature(Number(e.target.value))} 
              />
            </div>

            <div className="form-group">
              <label>
                Meals Served
                <span className="value-display">{mealsServed}</span>
              </label>
              <input 
                type="range" 
                min="100" max="2000" step="50"
                value={mealsServed} 
                onChange={(e) => setMealsServed(Number(e.target.value))} 
              />
            </div>

            <div className="form-group">
              <label>
                Day of Week
                <span className="value-display">{days[dayOfWeek]}</span>
              </label>
              <input 
                type="range" 
                min="0" max="6" 
                value={dayOfWeek} 
                onChange={(e) => setDayOfWeek(Number(e.target.value))} 
              />
            </div>

            <div className="form-group">
              <button 
                className={`toggle-btn ${specialEvent ? 'active' : ''}`}
                onClick={() => setSpecialEvent(specialEvent === 1 ? 0 : 1)}
              >
                Special Event Active: {specialEvent ? 'YES' : 'NO'}
              </button>
            </div>

            <div className="prediction-result">
              <h3>Predicted Waste</h3>
              <div className="prediction-value">
                {prediction !== null ? prediction.toFixed(1) : '-'}
                <span className="prediction-unit">kg</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
