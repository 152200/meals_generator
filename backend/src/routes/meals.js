const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middleware/auth');
const pool           = require('../../db');

// ── List all active meals ─────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM meals WHERE is_active = 1 ORDER BY category, name');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Add a single meal ─────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, nameAr, category, calories, protein, carbs, fat, fiber,
            ingredients, preparation, tags, imageUrl } = req.body;

    const [result] = await pool.query(
      `INSERT INTO meals
         (name, name_ar, category, calories, protein, carbs, fat, fiber,
          ingredients, preparation, tags, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, nameAr || null, category || 'any', calories,
        protein || null, carbs || null, fat || null, fiber || null,
        ingredients ? JSON.stringify(ingredients) : null,
        preparation || null,
        Array.isArray(tags) ? tags.join(',') : (tags || null),
        imageUrl || null,
      ]
    );
    res.status(201).json({ id: result.insertId, message: 'Meal added' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Seed 60 meals (call once: POST /api/meals/seed) ───────────
router.post('/seed', async (req, res) => {
  try {
    const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM meals');
    if (count > 0) return res.json({ message: 'Meals already seeded', count });

    // The meals are already in schema.sql INSERT IGNORE block.
    // This endpoint is a convenience fallback if the SQL file wasn't fully run.
    return res.json({
      message: '⚠️  Please run schema.sql in phpMyAdmin to seed meals. ' +
               'The INSERT IGNORE block at the bottom seeds all 60 meals automatically.',
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Update a meal ─────────────────────────────────────────────
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, category, calories, protein, carbs, fat, fiber, tags } = req.body;
    await pool.query(
      `UPDATE meals SET name=?, category=?, calories=?, protein=?, carbs=?, fat=?, fiber=?, tags=?
        WHERE id=?`,
      [name, category, calories, protein, carbs, fat, fiber,
       Array.isArray(tags) ? tags.join(',') : (tags || null),
       req.params.id]
    );
    res.json({ message: 'Meal updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Soft-delete ───────────────────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('UPDATE meals SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Meal removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
