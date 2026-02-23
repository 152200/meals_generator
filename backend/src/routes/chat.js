const express        = require('express');
const router         = express.Router();
const Groq           = require('groq-sdk');
const authMiddleware = require('../middleware/auth');
const pool           = require('../../db');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ── Nutrition helper ──────────────────────────────────────────
function calculateNutrition(profile) {
  const { age, weight, height, gender, activityLevel, goalWeight, goalType } = profile;
  let bmr = gender === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

  const m = { sedentary:1.2, light:1.375, moderate:1.55, active:1.725, very_active:1.9 };
  const tdee = bmr * (m[activityLevel] || 1.55);
  let targetCalories = tdee;
  if (goalType === 'lose') targetCalories = tdee - 500;
  if (goalType === 'gain') targetCalories = tdee + 300;

  const weightDiff  = Math.abs(weight - (goalWeight || weight));
  const weeksToGoal = goalType !== 'maintain' ? Math.ceil(weightDiff / 0.5) : 0;
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), targetCalories: Math.round(targetCalories), weeksToGoal };
}

// ── POST /api/chat ────────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const user = req.user;

    // Load all active meals from MySQL
    const [meals] = await pool.query('SELECT * FROM meals WHERE is_active = 1 ORDER BY category, name');

    const mealsCatalog = meals.map(m =>
      `ID:${m.id} | "${m.name}" | Category:${m.category} | Cal:${m.calories} | ` +
      `Protein:${m.protein}g | Carbs:${m.carbs}g | Fat:${m.fat}g | Fiber:${m.fiber}g | Tags:[${m.tags || ''}]`
    ).join('\n');

    // Build user context
    let userContext  = `User: ${user.name}`;
    let targetCals   = '';
    if (user.profile) {
      const n = calculateNutrition(user.profile);
      targetCals = n.targetCalories;
      userContext += `
Profile:
- Age: ${user.profile.age} years
- Weight: ${user.profile.weight} kg
- Height: ${user.profile.height} cm
- Gender: ${user.profile.gender}
- Activity Level: ${user.profile.activityLevel}
- Goal: ${user.profile.goalType} weight (current: ${user.profile.weight}kg → goal: ${user.profile.goalWeight}kg)
- BMR: ${n.bmr} kcal/day
- TDEE: ${n.tdee} kcal/day
- TARGET CALORIES: ${n.targetCalories} kcal/day
- Estimated time to goal: ${n.weeksToGoal} weeks`;
    }

    const systemPrompt = `You are NutriBot, an expert AI nutritionist and meal planner.

YOUR DATABASE CONTAINS EXACTLY THESE MEALS — ONLY RECOMMEND FROM THIS LIST:
${mealsCatalog}

${userContext}

RULES:
1. ONLY recommend meals from the list above.
2. Base plans on the user's calorie target (${targetCals} kcal).
3. Choose 2 or 3 meals based on calorie needs:
   - < 1400 kcal: 2 meals only (skip breakfast OR lunch)
   - 1400-1700 kcal: 2 meals + snack
   - > 1700 kcal: 3 full meals
4. Format meal plans clearly:
   🌅 BREAKFAST: [Meal Name] — X calories
   🌞 LUNCH: [Meal Name] — X calories
   🌙 DINNER: [Meal Name] — X calories
   📊 TOTAL: X calories (target: ${targetCals} kcal)
5. Vary meals — avoid repeating same plan.
6. Be warm, encouraging, supportive.
7. If no profile: ask user to complete their profile first.`;

    // Fetch last 10 messages from MySQL chat_history
    const [history] = await pool.query(
      'SELECT role, content FROM chat_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
      [user.id]
    );
    const recentHistory = history.reverse().map(h => ({ role: h.role, content: h.content }));

    // Call Groq (Llama 3 70B — free tier)
    const completion = await groq.chat.completions.create({
      model:       'llama-3.3-70b-versatile',
      messages:    [{ role: 'system', content: systemPrompt }, ...recentHistory, { role: 'user', content: message }],
      temperature: 0.7,
      max_tokens:  1500,
    });

    const aiResponse = completion.choices[0]?.message?.content || 'Sorry, could not generate a response.';

    // Save both turns to chat_history
    await pool.query(
      'INSERT INTO chat_history (user_id, role, content) VALUES (?, ?, ?), (?, ?, ?)',
      [user.id, 'user', message, user.id, 'assistant', aiResponse]
    );

    res.json({ message: aiResponse });

  } catch (err) {
    console.error('Chat error:', err);
    if (err.status === 401) return res.status(500).json({ message: 'Invalid Groq API key.' });
    res.status(500).json({ message: 'AI service error: ' + err.message });
  }
});

// ── GET history ───────────────────────────────────────────────
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT role, content, created_at AS timestamp FROM chat_history WHERE user_id = ? ORDER BY created_at ASC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── DELETE history ────────────────────────────────────────────
router.delete('/history', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM chat_history WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'History cleared' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
