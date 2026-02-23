const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middleware/auth');
const pool           = require('../../db');

// ── Nutrition calculator (pure, no DB) ───────────────────────
function calculateNutrition(profile) {
  const { age, weight, height, gender, activityLevel, goalWeight, goalType } = profile;

  let bmr = gender === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

  const multipliers = {
    sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
  };
  const tdee = bmr * (multipliers[activityLevel] || 1.55);

  let targetCalories = tdee;
  if (goalType === 'lose')  targetCalories = tdee - 500;
  if (goalType === 'gain')  targetCalories = tdee + 300;

  const weightDiff  = Math.abs(weight - (goalWeight || weight));
  const weeksToGoal = goalType !== 'maintain' ? Math.ceil(weightDiff / 0.5) : 0;

  return {
    bmr:            Math.round(bmr),
    tdee:           Math.round(tdee),
    targetCalories: Math.round(targetCalories),
    weeksToGoal,
  };
}

// ── Save / Update profile ─────────────────────────────────────
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { age, weight, height, gender, activityLevel, goalWeight, goalType } = req.body;

    await pool.query(
      `UPDATE users
          SET age = ?, weight = ?, height = ?, gender = ?,
              activity_level = ?, goal_weight = ?, goal_type = ?
        WHERE id = ?`,
      [age, weight, height, gender, activityLevel, goalWeight || null, goalType, req.user.id]
    );

    const profile   = { age, weight, height, gender, activityLevel, goalWeight, goalType };
    const nutrition = calculateNutrition(profile);
    res.json({ profile, nutrition });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get profile + computed nutrition ─────────────────────────
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    if (!user.profile) return res.json({ profile: null, nutrition: null });

    const nutrition = calculateNutrition(user.profile);
    res.json({ profile: user.profile, nutrition });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
