require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rawBodyMiddleware = require('./middleware/rawBody');

const app = express();
const PORT = process.env.PORT || 3000;

// ========================================
// MIDDLEWARE
// ========================================

// CORS configuration
app.use(cors());

// Raw body middleware (must come BEFORE express.json())
// This is required for WPForms signature verification
app.use(rawBodyMiddleware);

// JSON body parser
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ========================================
// DATABASE CONNECTION
// ========================================

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// ========================================
// ROUTES
// ========================================

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'WPForms Webhook API is running',
    version: '1.0.0',
    endpoints: {
      webhook: 'POST /api/contactforms',
      getAll: 'GET /api/contactforms',
      getOne: 'GET /api/contactforms/:id'
    }
  });
});

// Contact forms routes
const contactFormsRouter = require('./routes/contactForms');
app.use('/api/contactforms', contactFormsRouter);

// ========================================
// ERROR HANDLING
// ========================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {
  console.log('========================================');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/`);
  console.log(`📡 Webhook endpoint: http://localhost:${PORT}/api/contactforms`);
  console.log('========================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('⚠️  SIGTERM signal received: closing HTTP server');
  mongoose.connection.close(false, () => {
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n⚠️  SIGINT signal received: closing HTTP server');
  mongoose.connection.close(false, () => {
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  });
});
