// backend/routes/menu.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// --- Add a New Menu Item ---
// @route   POST /api/menu
router.post('/', async (req, res) => {
  const { restaurant_id, name, description, price, image_url } = req.body;

  if (!restaurant_id || !name || !price) {
    return res.status(400).json({ msg: 'Please provide restaurant, name, and price' });
  }

  try {
    const sql = `
      INSERT INTO menu_items (restaurant_id, name, description, price, image_url) 
      VALUES (?, ?, ?, ?, ?)
    `;
    // Use a placeholder image if none provided
    const finalImage = image_url || 'https://source.unsplash.com/random?food';
    
    await db.query(sql, [restaurant_id, name, description, price, finalImage]);
    res.status(201).json({ msg: 'Item added successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// --- Delete a Menu Item ---
// @route   DELETE /api/menu/:id
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    res.json({ msg: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;