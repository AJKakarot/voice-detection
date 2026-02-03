/**
 * Voice Detection Service - uses ASR (speech-to-text) as a proxy for voice detection.
 * Supports Fal.ai (free credits), Replicate, or DEMO_MODE for testing without API.
 */

const { HfInference } = require('@huggingface/inference');
const { fal } = require('@fal-ai/client');

// Fal.ai supported: audio/mpeg, audio/mp4, audio/wav, audio/x-wav
const MIME_MAP = { wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/mp4' };

/**
 * Detects whether audio contains real speech (ASR proxy).
 * @param {string} audioBase64 - Base64-encoded audio data
 * @param {string} audioFormat - Format hint: wav, mp3, m4a, aac (default: wav)
 * @returns {Promise<{result: string, confidence: number}>} Detection result
 */
async function detectVoice(audioBase64, audioFormat = 'wav') {
  const audioBuffer = Buffer.from(audioBase64, 'base64');

  if (audioBuffer.length === 0) {
    throw new Error('Invalid audio: could not decode base64 data');
  }

  // Demo mode: return mock response for testing without paid API
  if (process.env.DEMO_MODE === 'true') {
    return {
      result: 'real',
      confidence: 0.92,
    };
  }

  const falKey = process.env.FAL_KEY || process.env.FAL_AI_API_KEY;
  const replicateToken = process.env.REPLICATE_API_TOKEN;

  let text = '';

  if (falKey) {
    // Use Fal.ai client directly (avoids Blob content-type issues)
    const mimeType = MIME_MAP[audioFormat?.toLowerCase()] || 'audio/wav';
    const audioUrl = `data:${mimeType};base64,${audioBase64}`;
    const result = await fal.subscribe('fal-ai/whisper', {
      input: { audio_url: audioUrl },
    });
    text = (result.data?.text || '').trim();
  } else if (replicateToken) {
    const hf = new HfInference(replicateToken);
    const audioBlob = new Blob([audioBuffer], {
      type: MIME_MAP[audioFormat?.toLowerCase()] || 'audio/wav',
    });
    const transcription = await hf.automaticSpeechRecognition({
      model: 'openai/whisper-large-v3',
      data: audioBlob,
      provider: 'replicate',
    });
    text = (transcription?.text || '').trim();
  } else {
    throw new Error(
      'Set FAL_KEY (https://fal.ai/dashboard/keys) or REPLICATE_API_TOKEN in .env. Or use DEMO_MODE=true for testing.'
    );
  }

  const result = text.length > 0 ? 'real' : 'fake';
  const confidence = text.length > 0 ? Math.min(0.95, 0.7 + text.length * 0.01) : 0.85;

  return {
    result,
    confidence: Math.round(confidence * 100) / 100,
  };
}

module.exports = { detectVoice };
