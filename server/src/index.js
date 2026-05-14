import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from '../routes/auth.js';
import categoriesRoutes from '../routes/categories.js';
import productsRoutes from '../routes/products.js';
import ordersRoutes from '../routes/orders.js';
import wishlistRoutes from '../routes/wishlist.js';
import adminRoutes from '../routes/admin.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/categories', categoriesRoutes);
app.use('/products', productsRoutes);
app.use('/orders', ordersRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
