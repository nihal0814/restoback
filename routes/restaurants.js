// routes/restaurants.js

const express = require('express');
const db = require('../db');
const router = express.Router();

// We will add our routes here

module.exports = router;


// --- Get All Restaurants ---
// @route   GET /api/restaurants
// @desc    Get a list of all restaurants
router.get('/', async (req, res) => {
  try {
    const [restaurants] = await db.query('SELECT * FROM restaurants');
    res.json(restaurants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});



// --- Get a Single Restaurant and its Menu ---
// @route   GET /api/restaurants/:id
// @desc    Get details for one restaurant and its full menu
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params; // Get the restaurant ID from the URL

    // 1. Get restaurant details
    const [restaurantRows] = await db.query(
      'SELECT * FROM restaurants WHERE id = ?',
      [id]
    );

    if (restaurantRows.length === 0) {
      return res.status(404).json({ msg: 'Restaurant not found' });
    }

    const restaurant = restaurantRows[0];

    // 2. Get menu items for that restaurant
    const [menuItems] = await db.query(
      'SELECT * FROM menu_items WHERE restaurant_id = ?',
      [id]
    );

    // 3. Combine the results
    const responseData = {
      ...restaurant, // Spread all restaurant details
      menu: menuItems  // Add the menu as an array
    };

    res.json(responseData);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


// --- Search Restaurants ---
// @route   GET /api/restaurants/search?q=pizza
router.get('/search', async (req, res) => {
  try {
    // Get the query parameter 'q' from the URL
    const { q } = req.query; 

    if (!q) {
      return res.status(400).json({ msg: 'No search query provided' });
    }

    // SQL Query using LIKE for partial matches
    // We search in BOTH 'name' and 'cuisine_type' columns
    const sql = `
      SELECT * FROM restaurants 
      WHERE name LIKE ? OR cuisine_type LIKE ?
    `;
    
    // Add % wildcards for partial matching (e.g., %pizza%)
    const searchTerm = `%${q}%`;
    
    const [results] = await db.query(sql, [searchTerm, searchTerm]);

    res.json(results);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});