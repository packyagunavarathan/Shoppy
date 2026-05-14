import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { items, delivery_address } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items array required' });
    }

    await client.query('BEGIN');

    let total = 0;
    const lineDetails = [];

    for (const line of items) {
      const { product_id, quantity } = line;
      if (!product_id || !quantity || quantity < 1) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Each item needs product_id and quantity' });
      }

      const prod = await client.query(
        'SELECT id, selling_price, stock FROM products WHERE id = $1 FOR UPDATE',
        [Number(product_id)]
      );
      if (prod.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Product ${product_id} not found` });
      }
      const p = prod.rows[0];
      if (p.stock < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Insufficient stock for product ${product_id}` });
      }

      const lineTotal = Number(p.selling_price) * quantity;
      total += lineTotal;
      lineDetails.push({ product_id: p.id, quantity, price_at_purchase: p.selling_price });
    }

    const orderInsert = await client.query(
      `INSERT INTO orders (user_id, total_amount, status, delivery_address)
       VALUES ($1, $2, 'Pending', $3)
       RETURNING id, user_id, total_amount, status, delivery_address, created_at`,
      [req.user.id, total, delivery_address != null ? String(delivery_address) : '']
    );
    const order = orderInsert.rows[0];

    for (const line of lineDetails) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, $3, $4)`,
        [order.id, line.product_id, line.quantity, line.price_at_purchase]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
        line.quantity,
        line.product_id,
      ]);
    }

    await client.query('COMMIT');

    const itemsResult = await pool.query(
      `SELECT oi.id, oi.product_id, oi.quantity, oi.price_at_purchase, p.name AS product_name, p.image_url
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = $1`,
      [order.id]
    );

    res.status(201).json({ ...order, items: itemsResult.rows });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

router.get('/my', authenticateToken, async (req, res) => {
  try {
    const orders = await pool.query(
      `SELECT id, user_id, total_amount, status, delivery_address, created_at
       FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );

    const out = [];
    for (const o of orders.rows) {
      const items = await pool.query(
        `SELECT oi.product_id, oi.quantity, oi.price_at_purchase, p.name AS product_name, p.image_url
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1`,
        [o.id]
      );
      out.push({ ...o, items: items.rows });
    }
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const orders = await pool.query(
      `SELECT o.id, o.user_id, o.total_amount, o.status, o.delivery_address, o.created_at,
              u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );

    const out = [];
    for (const o of orders.rows) {
      const items = await pool.query(
        `SELECT oi.product_id, oi.quantity, oi.price_at_purchase, p.name AS product_name, p.image_url
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1`,
        [o.id]
      );
      out.push({ ...o, items: items.rows });
    }
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id/status', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!['Pending', 'Shipped', 'Delivered'].includes(status)) {
      return res.status(400).json({ error: 'status must be Pending, Shipped, or Delivered' });
    }
    const result = await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2
       RETURNING id, user_id, total_amount, status, delivery_address, created_at`,
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
