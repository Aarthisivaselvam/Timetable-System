// backend/server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api', apiRoutes);

// Serve the static frontend (index.html, login.html, style.css, script.js, etc.)
// The frontend files live one level up from /backend
const frontendPath = path.join(__dirname, '..');
app.use(express.static(frontendPath));

// Fallback: any non-API GET request returns index.html (simple SPA-style routing)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Timetable System running at http://localhost:${PORT}`);
  console.log(`   API available at http://localhost:${PORT}/api`);
});
