require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const summarizeRoute = require('./routes/summarize');
const historyRoute = require('./routes/history');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api/summarize', summarizeRoute);
app.use('/api/history', historyRoute);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YT Summarizer API is running 🚀' });
});

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
