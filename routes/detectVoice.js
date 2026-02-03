/**
 * Detect Voice Routes - defines POST /detect-voice endpoint.
 */

const express = require('express');
const router = express.Router();
const detectVoiceController = require('../controllers/detectVoiceController');

// POST /detect-voice - Detect if audio is AI-generated or real
router.post('/', detectVoiceController.detectVoice);

module.exports = router;
