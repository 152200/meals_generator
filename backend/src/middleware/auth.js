const jwt  = require('jsonwebtoken');
const pool = require('../../db');

module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [rows] = await pool.query(
      'SELECT id, name, email, age, weight, height, gender, activity_level, goal_weight, goal_type FROM users WHERE id = ?',
      [decoded.id]
    );
    if (!rows.length) return res.status(401).json({ message: 'User not found' });

    // Normalise profile shape so existing route code works unchanged
    const u = rows[0];
    req.user = {
      _id: u.id,
      id:  u.id,
      name:  u.name,
      email: u.email,
      profile: u.age ? {
        age:           u.age,
        weight:        u.weight,
        height:        u.height,
        gender:        u.gender,
        activityLevel: u.activity_level,
        goalWeight:    u.goal_weight,
        goalType:      u.goal_type,
      } : null,
    };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};
