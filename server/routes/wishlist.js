import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT w.id, w.product_id, w.created_at,
              p.name, p.description, p.image_url, p.category_id, p.selling_price, p.purchase_price, p.stock,
              c.name AS category_name
       FROM wishlist w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:product_id', authenticateToken, async (req, res) => {
  try {
    const productId = Number(req.params.product_id);
    const check = await pool.query('SELECT id FROM products WHERE id = $1', [productId]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    await pool.query(
      `INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO NOTHING`,
      [req.user.id, productId]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:product_id', authenticateToken, async (req, res) => {
  try {
    const productId = Number(req.params.product_id);
    await pool.query('DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      productId,
    ]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
