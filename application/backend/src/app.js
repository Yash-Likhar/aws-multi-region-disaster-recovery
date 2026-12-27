import express from 'express';
import cors from 'cors';
import pool from './config/database.js';

import productRoutes from './routes/product.routes.js';
import authRoutes from './routes/auth.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:4173',
  ],
}));

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TechStore backend is running!',
  });
});

// Database health check
app.get('/api/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.status(200).json({
      success: true,
      message: 'MySQL database connection successful!',
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);

    res.status(503).json({
      success: false,
      message: 'Database connection unavailable.',
    });
  }
});

// API routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error('Application error:', err);

  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : 'Internal server error.',
  });
});

export default app;
