import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
const apiUrl = import.meta.env.VITE_API_URL;

export default function ProfilePage() {
  const [form, setForm] = useState({
    age: '', weight: '', height: '', gender: 'male',
    activityLevel: 'moderate', goalWeight: '', goalType: 'lose'
  });
  const [nutrition, setNutrition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${apiUrl}/api/user/profile`).then(res => {
      if (res.data.profile) {
        setForm(res.data.profile);
        setNutrition(res.data.nutrition);
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(`${apiUrl}/api/user/profile`, form);
      setNutrition(res.data.nutrition);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving profile');
    } finally {
      setLoading(false);
    }
  };

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const activityLabels = {
    sedentary: '🪑 Sedentary (desk job, no exercise)',
    light: '🚶 Light (1-3 days/week)',
    moderate: '🏃 Moderate (3-5 days/week)',
    active: '💪 Active (6-7 days/week)',
    very_active: '🔥 Very Active (athlete/physical job)'
  };

  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="profile-logo">🥗 NutriBot</div>
        <div className="header-actions">
          <button className="btn-chat" onClick={() => navigate('/chat')}>💬 Go to Chat</button>
          <button className="btn-logout" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <div className="profile-content">
        <div className="profile-form-card">
          <h2>Your Health Profile</h2>
          <p className="subtitle">Fill in your details so NutriBot can personalize your meal plan</p>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field-group">
                <label>Age</label>
                <div className="input-with-unit">
                  <input type="number" value={form.age} onChange={e => f('age', e.target.value)} placeholder="25" min="10" max="100" required />
                  <span className="unit">years</span>
                </div>
              </div>
              <div className="field-group">
                <label>Gender</label>
                <div className="gender-toggle">
                  <button type="button" className={form.gender === 'male' ? 'active' : ''} onClick={() => f('gender', 'male')}>♂ Male</button>
                  <button type="button" className={form.gender === 'female' ? 'active' : ''} onClick={() => f('gender', 'female')}>♀ Female</button>
                </div>
              </div>
              <div className="field-group">
                <label>Current Weight</label>
                <div className="input-with-unit">
                  <input type="number" value={form.weight} onChange={e => f('weight', e.target.value)} placeholder="70" min="30" max="300" required />
                  <span className="unit">kg</span>
                </div>
              </div>
              <div className="field-group">
                <label>Height</label>
                <div className="input-with-unit">
                  <input type="number" value={form.height} onChange={e => f('height', e.target.value)} placeholder="175" min="100" max="250" required />
                  <span className="unit">cm</span>
                </div>
              </div>
              <div className="field-group full">
                <label>Activity Level</label>
                <select value={form.activityLevel} onChange={e => f('activityLevel', e.target.value)}>
                  {Object.entries(activityLabels).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label>Your Goal</label>
                <div className="goal-toggle">
                  {['lose', 'maintain', 'gain'].map(g => (
                    <button key={g} type="button" className={form.goalType === g ? 'active' : ''} onClick={() => f('goalType', g)}>
                      {g === 'lose' ? '📉 Lose' : g === 'maintain' ? '⚖️ Maintain' : '📈 Gain'}
                    </button>
                  ))}
                </div>
              </div>
              {form.goalType !== 'maintain' && (
                <div className="field-group">
                  <label>Goal Weight</label>
                  <div className="input-with-unit">
                    <input type="number" value={form.goalWeight} onChange={e => f('goalWeight', e.target.value)} placeholder="65" min="30" max="300" />
                    <span className="unit">kg</span>
                  </div>
                </div>
              )}
            </div>

            {error && <div className="profile-error">{error}</div>}
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : '💾 Save & Calculate'}
            </button>
          </form>
        </div>

        {nutrition && (
          <div className="nutrition-card">
            <h3>📊 Your Personalized Stats</h3>
            <div className="stats-grid">
              <div className="stat">
                <span className="stat-label">BMR (Base Metabolic Rate)</span>
                <span className="stat-value">{nutrition.bmr} <small>kcal</small></span>
              </div>
              <div className="stat">
                <span className="stat-label">Daily Energy Expenditure</span>
                <span className="stat-value">{nutrition.tdee} <small>kcal</small></span>
              </div>
              <div className="stat highlight">
                <span className="stat-label">🎯 Target Daily Calories</span>
                <span className="stat-value">{nutrition.targetCalories} <small>kcal</small></span>
              </div>
              {nutrition.weeksToGoal > 0 && (
                <div className="stat">
                  <span className="stat-label">⏱ Estimated Time to Goal</span>
                  <span className="stat-value">{nutrition.weeksToGoal} <small>weeks</small></span>
                </div>
              )}
            </div>
            <div className="meal-plan-note">
              {nutrition.targetCalories < 1400
                ? '🍽️ NutriBot will plan 2 meals/day for you (optimal for your calorie target)'
                : nutrition.targetCalories < 1700
                ? '🍽️ NutriBot will plan 2 meals + snack/day for you'
                : '🍽️ NutriBot will plan 3 full meals/day for you'}
            </div>
            <button className="chat-now-btn" onClick={() => navigate('/chat')}>
              💬 Start Chatting with NutriBot →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
