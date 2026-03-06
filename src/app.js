const path = require('path');
const express = require('express');
const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const friendRoutes = require('./routes/friendRoutes');
const adminRoutes = require('./routes/adminRoutes');
const fxRoutes = require('./routes/fxRoutes');
const { error } = require('./lib/response');

const app = express();

app.use(express.json());

app.use('/api/v1', authRoutes);
app.use('/api/v1', paymentRoutes);
app.use('/api/v1', friendRoutes);
app.use('/api/v1', adminRoutes);
app.use('/api/v1', fxRoutes);

// Optional: only serves files if you later build the client into src/frontend. Your app runs at client (Vite dev server).
app.use(express.static(path.join(__dirname, 'frontend')));

app.use((req, res) => {
  return error(res, 'NOT_FOUND', 'Not found', 404);
});

app.use((err, req, res, next) => {
  console.error(err);
  return error(res, 'INTERNAL_ERROR', err.message || 'Internal server error', 500);
});

module.exports = app;
