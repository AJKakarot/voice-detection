/**
 * Voice Detection API - Express server entry point.
 * Detects whether audio files are AI-generated or real using Hugging Face ML model.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { validateApiKey } = require('./middleware/authMiddleware');
const detectVoiceRoutes = require('./routes/detectVoice');

const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// ============ Middleware ============

// Enable CORS for cross-origin requests
app.use(cors());

// Parse JSON body (50MB limit for large Base64 audio payloads)
app.use(express.json({ limit: '50mb' }));

// API key authentication - validates x-api-key header on all /detect-voice requests
app.use('/detect-voice', validateApiKey);

// ============ Routes ============

app.use('/detect-voice', detectVoiceRoutes);

// Serve UI (upload & test interface)
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check (no auth required)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Voice Detection API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
});

// ============ Start Server ============

app.listen(PORT, () => {
  console.log(`Voice Detection API running on port ${PORT}`);
});
