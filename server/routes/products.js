import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { category_id, search, sort, min_price, max_price } = req.query;

    const conditions = ['1=1'];
    const params = [];
    let i = 1;

    if (category_id) {
      conditions.push(`p.category_id = $${i++}`);
      params.push(Number(category_id));
    }
    if (search && String(search).trim()) {
      conditions.push(`(p.name ILIKE $${i} OR p.description ILIKE $${i})`);
      params.push(`%${String(search).trim()}%`);
      i++;
    }
    if (min_price !== undefined && min_price !== '') {
      conditions.push(`p.selling_price >= $${i++}`);
      params.push(Number(min_price));
    }
    if (max_price !== undefined && max_price !== '') {
      conditions.push(`p.selling_price <= $${i++}`);
      params.push(Number(max_price));
    }

    let orderBy = 'p.created_at DESC';
    switch (sort) {
      case 'price_asc':
        orderBy = 'p.selling_price ASC';
        break;
      case 'price_desc':
        orderBy = 'p.selling_price DESC';
        break;
      case 'newest':
        orderBy = 'p.created_at DESC';
        break;
      case 'popular':
        orderBy = `(
          SELECT COALESCE(SUM(oi.quantity), 0)
          FROM order_items oi WHERE oi.product_id = p.id
        ) DESC, p.created_at DESC`;
        break;
      default:
        orderBy = 'p.created_at DESC';
    }

    const sql = `
      SELECT p.id, p.name, p.description, p.image_url, p.category_id, p.purchase_price, p.selling_price,
             p.stock, p.created_at, c.name AS category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
    `;
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { name, description, image_url, category_id, purchase_price, selling_price, stock } = req.body;
    if (!name || category_id == null || purchase_price == null || selling_price == null) {
      return res.status(400).json({ error: 'name, category_id, purchase_price, and selling_price are required' });
    }
    const result = await pool.query(
      `INSERT INTO products (name, description, image_url, category_id, purchase_price, selling_price, stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, description, image_url, category_id, purchase_price, selling_price, stock, created_at`,
      [
        String(name).trim(),
        description ?? '',
        image_url ?? '',
        Number(category_id),
        Number(purchase_price),
        Number(selling_price),
        stock != null ? Number(stock) : 0,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, image_url, category_id, purchase_price, selling_price, stock } = req.body;

    const result = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        image_url = COALESCE($3, image_url),
        category_id = COALESCE($4, category_id),
        purchase_price = COALESCE($5, purchase_price),
        selling_price = COALESCE($6, selling_price),
        stock = COALESCE($7, stock)
      WHERE id = $8
      RETURNING id, name, description, image_url, category_id, purchase_price, selling_price, stock, created_at`,
      [
        name != null ? String(name).trim() : null,
        description != null ? description : null,
        image_url != null ? image_url : null,
        category_id != null ? Number(category_id) : null,
        purchase_price != null ? Number(purchase_price) : null,
        selling_price != null ? Number(selling_price) : null,
        stock != null ? Number(stock) : null,
        id,
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
