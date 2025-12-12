// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');

// @route   GET /api/auth
// @desc    Get user data
router.get('/', auth, async (req, res) => {
  try {
    const [user] = await db.query(
  'SELECT id, name, email, address, phone FROM users WHERE id = ?', 
  [req.user.id]
);
    res.json(user[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    // Check if user exists
    const [existing] = await db.query('SELECT email FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert user
    await db.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, password_hash]);

    // Create token
    // We need to get the ID of the user we just created to make the token
    const [newUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

    const payload = { user: { id: newUser[0].id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }
    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- Update User Profile ---
// @route   PUT /api/auth/profile
router.put('/profile', auth, async (req, res) => {
  const { address, phone } = req.body;
  try {
    await db.query(
      'UPDATE users SET address = ?, phone = ? WHERE id = ?',
      [address, phone, req.user.id]
    );
    // Return the updated user data
    const [updatedUser] = await db.query(
      'SELECT id, name, email, address, phone FROM users WHERE id = ?', 
      [req.user.id]
    );
    res.json(updatedUser[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});



module.exports = router;