const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const storeOwnerRoutes = require('./routes/storeOwner');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Detailed Logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`\n${timestamp} - ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Body:', req.body);
  }
  next();
});

// Routes
console.log('\n📍 Registering routes:');
console.log('  - /api/auth');
console.log('  - /api/admin');
console.log('  - /api/user');
console.log('  - /api/store-owner');

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/store-owner', storeOwnerRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running' });
});

// List all routes
app.get('/api/routes', (req, res) => {
  const routes = [
    'POST /api/auth/login',
    'POST /api/auth/signup',
    'POST /api/auth/logout',
    'GET /api/admin/dashboard',
    'GET /api/admin/users',
    'GET /api/admin/stores',
    'POST /api/admin/users',
    'POST /api/admin/stores',
    'GET /api/admin/users/:userId',
    'DELETE /api/admin/users/:userId',
    'DELETE /api/admin/stores/:storeId',
    'GET /api/user/stores',
    'POST /api/user/ratings/:storeId',
    'PUT /api/user/ratings/:storeId',
    'PUT /api/user/password',
    'GET /api/user/profile',
    'GET /api/store-owner/dashboard',
    'GET /api/store-owner/ratings',
    'PUT /api/store-owner/password'
  ];
  res.json({ routes });
});

// 404 handler
app.use((req, res) => {
  console.log('❌ Route not found:', req.method, req.path);
  res.status(404).json({ 
    message: 'Route not found',
    method: req.method,
    path: req.path,
    availableRoutes: [
      'POST /api/auth/login',
      'POST /api/auth/signup',
      'POST /api/auth/logout',
      'GET /api/admin/dashboard',
      'GET /api/admin/users',
      'GET /api/admin/stores',
      'POST /api/admin/users',
      'POST /api/admin/stores',
      'GET /api/user/stores',
      'POST /api/user/ratings/:storeId',
      'PUT /api/user/ratings/:storeId',
      'PUT /api/user/password',
      'GET /api/store-owner/dashboard',
      'GET /api/store-owner/ratings',
      'PUT /api/store-owner/password'
    ]
  });
});

app.use((err, req, res, next) => {
  console.error('\n Error occurred:');
  console.error('Message:', err.message);
  console.error('Stack:', err.stack);
  res.status(500).json({ 
    message: 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\nBackend server running on http://localhost:${PORT}`);
  console.log(` Frontend on http://localhost:3000`);
  console.log(`DB: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}\n`);
});