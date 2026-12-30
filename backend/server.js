import express from 'express';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import pelangganRoutes from './routes/pelanggan.routes.js';
import barberRoutes from './routes/barber.routes.js';
import layananRoutes from './routes/layanan.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import pembayaranRoutes from './routes/pembayaran.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.disable('x-powered-by');
app.set('etag', 'strong');
app.use(compression({ threshold: 256 }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Let browsers revalidate GET responses via ETag (304 Not Modified when unchanged)
app.use((req, res, next) => {
  if (req.method === 'GET' && req.path.startsWith('/api/')) {
    res.set('Cache-Control', 'no-cache');
  }
  next();
});

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'barbershop-backend'
  });
});

// API Routes
app.use('/api/pelanggan', pelangganRoutes);
app.use('/api/barber', barberRoutes);
app.use('/api/layanan', layananRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/pembayaran', pembayaranRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});
