require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/lists', require('./routes/lists'));
app.use('/api/items', require('./routes/items'));
app.use('/api/settings', require('./routes/settings'));

// Base route for connectivity test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Start DB connection then server
async function startServer() {
  await connectDB();
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
