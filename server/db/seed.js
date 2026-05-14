import dotenv from 'dotenv';
import { pool } from './pool.js';

dotenv.config();

const categories = [
  'Electronics',
  'Fashion',
  'Home & Furniture',
  'Books',
  'Sports',
];

const products = [
  {
    name: 'Wireless Earbuds Pro',
    description: 'Noise cancellation, 30h battery, IPX4',
    image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400',
    category: 'Electronics',
    purchase_price: 45,
    selling_price: 79.99,
    stock: 120,
  },
  {
    name: 'Smartphone X',
    description: '6.5" OLED, 128GB, dual camera',
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    category: 'Electronics',
    purchase_price: 420,
    selling_price: 599,
    stock: 45,
  },
  {
    name: 'Cotton Casual Shirt',
    description: 'Slim fit, breathable cotton',
    image_url: 'https://images.unsplash.com/photo-1596755094514-87b3405037cd?w=400',
    category: 'Fashion',
    purchase_price: 12,
    selling_price: 29.99,
    stock: 200,
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight mesh, cushioned sole',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: 'Sports',
    purchase_price: 35,
    selling_price: 69,
    stock: 80,
  },
  {
    name: 'Wooden Desk Lamp',
    description: 'LED warm light, adjustable arm',
    image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
    category: 'Home & Furniture',
    purchase_price: 18,
    selling_price: 39.5,
    stock: 60,
  },
  {
    name: 'Best Seller Novel Set',
    description: '3 award-winning fiction paperbacks',
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    category: 'Books',
    purchase_price: 15,
    selling_price: 34.99,
    stock: 150,
  },
];

async function main() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS c FROM products');
  if (rows[0].c > 0) {
    console.log('Products already exist; skipping seed.');
    await pool.end();
    return;
  }

  await pool.query('BEGIN');
  try {
    const catMap = new Map();
    for (const name of categories) {
      const r = await pool.query(
        `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING RETURNING id`,
        [name]
      );
      if (r.rows[0]) {
        catMap.set(name, r.rows[0].id);
      } else {
        const existing = await pool.query('SELECT id FROM categories WHERE name = $1', [name]);
        catMap.set(name, existing.rows[0].id);
      }
    }

    for (const p of products) {
      const cid = catMap.get(p.category);
      await pool.query(
        `INSERT INTO products (name, description, image_url, category_id, purchase_price, selling_price, stock)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [p.name, p.description, p.image_url, cid, p.purchase_price, p.selling_price, p.stock]
      );
    }
    await pool.query('COMMIT');
    console.log('Seed complete.');
  } catch (e) {
    await pool.query('ROLLBACK');
    throw e;
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
