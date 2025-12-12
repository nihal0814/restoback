// backend/routes/reviews.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// --- Get Reviews for a Restaurant ---
// @route   GET /api/reviews/:restaurantId
router.get('/:restaurantId', async (req, res) => {
  try {
    const [reviews] = await db.query(
      'SELECT * FROM reviews WHERE restaurant_id = ? ORDER BY created_at DESC',
      [req.params.restaurantId]
    );
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// --- Add a Review ---
// @route   POST /api/reviews
router.post('/', async (req, res) => {
  const { restaurant_id, user_name, rating, comment } = req.body;

  if (!rating || !user_name) {
    return res.status(400).json({ msg: 'Rating and Name are required' });
  }

  try {
    await db.query(
      'INSERT INTO reviews (restaurant_id, user_name, rating, comment) VALUES (?, ?, ?, ?)',
      [restaurant_id, user_name, rating, comment]
    );
    res.status(201).json({ msg: 'Review added' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;