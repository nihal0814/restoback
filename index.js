// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const restaurantRoutes = require('./routes/restaurants');
const orderRoutes = require('./routes/orders');
const authRoutes = require('./routes/auth'); 
const menuRoutes = require('./routes/menu'); 
const reviewRoutes = require('./routes/reviews'); // We will update this file next

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:3000'
}));
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Food Ordering API is running!');
});

// API Routes
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/orders', orderRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/reviews', reviewRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

