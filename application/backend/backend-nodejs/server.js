require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { limiter } = require('./middleware/rateLimit');
const routes = require('./routes');            // mounts all /api routes
const { errorHandler, notFound } = require('./middleware/error'); // tiny built-ins below
const { pool } = require('./config/database');        // <-- get pool here

const app = express();
const PORT = process.env.PORT || 8001;

// security + parsers
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// health
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Node.js backend is running', timestamp: new Date().toISOString() });
});

// all feature routes
app.use('/api', routes);

// errors
app.use(errorHandler);
app.use(notFound);

const server = app.listen(PORT, () => {
  console.log(`Node.js server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  const { pool } = require('./config/database');
  await pool.end().catch(() => {});
  server.close(() => process.exit(0));
});
