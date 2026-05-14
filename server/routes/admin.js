import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/summary', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const [products, orders, revenue, byCategory] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM products'),
      pool.query('SELECT COUNT(*)::int AS c FROM orders'),
      pool.query('SELECT COALESCE(SUM(total_amount), 0)::numeric AS s FROM orders'),
      pool.query(
        `SELECT c.name AS category, COALESCE(SUM(oi.quantity * oi.price_at_purchase), 0)::numeric AS revenue
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         LEFT JOIN order_items oi ON oi.product_id = p.id
         GROUP BY c.id, c.name
         ORDER BY c.name`
      ),
    ]);

    res.json({
      totalProducts: products.rows[0].c,
      totalOrders: orders.rows[0].c,
      totalRevenue: Number(revenue.rows[0].s),
      salesByCategory: byCategory.rows.map((r) => ({
        category: r.category,
        revenue: Number(r.revenue),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
