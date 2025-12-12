// backend/routes/orders.js

const express = require('express');
const db = require('../db');
const router = express.Router();
const auth = require('../middleware/auth');

// --- Create a New Order (Guest Checkout) ---
// @route   POST /api/orders
// @desc    Create a new order for a guest
router.post('/', async (req, res) => {
 const { 
    restaurant_id, 
    total_price, 
    items,
    guest_name, 
    guest_email,
    user_id,
    user_name,
    user_email,
    address,
    payment_method
  } = req.body;

  let finalName = guest_name;
  let finalEmail = guest_email;
  let finalUserId = null;

  // Logic: If user is logged in, use their details
  if (user_id) {
    finalUserId = user_id;
    finalName = user_name;
    finalEmail = user_email;
  }

  // Basic validation
  if (!finalName || !finalEmail || !restaurant_id || !items || !address) { // Added !address check
    return res.status(400).json({ msg: 'Please fill in all fields including address' });
  }

  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Insert into 'orders' table
    // We save BOTH user_id (if exists) AND the name/email strings
    const orderSql = `
    INSERT INTO orders 
    (user_id, guest_name, guest_email, restaurant_id, total_price, address, payment_method) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  const [orderResult] = await connection.query(orderSql, [
    finalUserId, 
    finalName, 
    finalEmail, 
    restaurant_id, 
    total_price,
    address,         // Save address
    payment_method   // Save method
  ]);
    
    const newOrderId = orderResult.insertId;

    // Insert items (Same as before)
    const itemSql = 'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ?';
    const itemValues = items.map(item => [
      newOrderId,
      item.menu_item_id,
      item.quantity,
      item.price
    ]);
    await connection.query(itemSql, [itemValues]);

    await connection.commit();
    res.status(201).json({ msg: 'Order created', orderId: newOrderId });

  } catch (err) {
    if (connection) await connection.rollback();
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    if (connection) connection.release();
  }
});

// --- Get Logged-in User's Orders ---
// @route   GET /api/orders/my-orders
// @access  Private (Requires Token)
router.get('/my-orders', auth, async (req, res) => {
  try {
    // req.user.id comes from the 'auth' middleware decoding the token
    const userId = req.user.id;

    const sql = `
      SELECT o.*, r.name as restaurant_name 
      FROM orders o 
      JOIN restaurants r ON o.restaurant_id = r.id 
      WHERE o.user_id = ? 
      ORDER BY o.created_at DESC
    `;
    
    const [orders] = await db.query(sql, [userId]);
    res.json(orders);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- Get Order History by Email ---
// @route   GET /api/orders/:email
// @desc    Get all orders for a specific email
router.get('/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE guest_email = ? ORDER BY created_at DESC',
      [email]
    );
    
    res.json(orders);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- ADMIN: Get ALL Orders ---
// @route   GET /api/orders/admin/all
router.get('/admin/all', async (req, res) => {
  try {
    // Fetch all orders, ordered by newest first
    // We also join with restaurants to see which restaurant the order is for
    const sql = `
      SELECT o.*, r.name as restaurant_name 
      FROM orders o 
      JOIN restaurants r ON o.restaurant_id = r.id 
      ORDER BY o.created_at DESC
    `;
    const [orders] = await db.query(sql);
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- ADMIN: Update Order Status ---
// @route   PUT /api/orders/:id/status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // e.g., { status: 'Delivered' }

    // Update the status in the database
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    res.json({ msg: 'Order status updated' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;