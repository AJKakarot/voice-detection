/**
 * Detect Voice Controller - handles HTTP request/response for voice detection endpoint.
 */

const voiceDetectionService = require('../services/voiceDetectionService');

/**
 * POST /detect-voice
 * Accepts JSON body with audio_base64, returns real/fake detection result.
 */
async function detectVoice(req, res) {
  try {
    // Extract Base64 audio from body (supports multiple field names for GUVI/compatibility)
    const audioBase64 =
      req.body.audio_base64 ??
      req.body.audioBase64 ??
      req.body.audio ??
      req.body.Audio_Base64_Format ??
      req.body['Audio Base64 Format'];

    // Validate: audio is required
    if (!audioBase64) {
      const receivedKeys = Object.keys(req.body || {}).filter(Boolean);
      return res.status(400).json({
        status: 'error',
        message:
          receivedKeys.length > 0
            ? `Missing audio data. Expected one of: audio_base64, audioBase64, audio, Audio_Base64_Format. Received keys: ${receivedKeys.join(', ')}`
            : 'Missing required field: audio_base64. Send Base64-encoded audio in JSON body.',
      });
    }

    if (typeof audioBase64 !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid audio_base64: must be a string',
      });
    }

    // Call service layer for AI inference (supports audio_format, audioFormat, Audio Format)
    const audioFormat =
      req.body.audio_format ?? req.body.audioFormat ?? req.body['Audio Format'] ?? 'wav';
    const { result, confidence } = await voiceDetectionService.detectVoice(audioBase64, audioFormat);

    return res.json({
      status: 'success',
      result,
      confidence,
    });
  } catch (error) {
    console.error('[detectVoice] Error:', error.message);

    // Handle known validation/configuration errors
    if (error.message.includes('Invalid audio') || error.message.includes('could not decode')) {
      return res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }

    if (error.message.includes('configuration error') || error.message.includes('Hugging Face API')) {
      return res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }

    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error',
    });
  }
}

module.exports = { detectVoice };
