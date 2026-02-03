#!/usr/bin/env node
/**
 * Simple API test script for /detect-voice
 * Run: npm test  (or node test-api.js)
 * Ensure server is running: npm start
 */

require('dotenv').config();

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const API_KEY = process.env.API_KEY || process.env.GUVI_API_KEY || 'abc123';

// Minimal valid base64 (tiny WAV header - 44 bytes)
const MINIMAL_AUDIO_BASE64 =
  'UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

async function testDetectVoice() {
  console.log('\n--- Voice Detection API Test ---\n');
  console.log('Base URL:', BASE_URL);
  console.log('API Key:', API_KEY ? '***' + API_KEY.slice(-4) : '(none)');
  console.log('');

  // Test 1: Valid request
  console.log('Test 1: POST /detect-voice (valid request)...');
  try {
    const res = await fetch(`${BASE_URL}/detect-voice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        language: 'English',
        audio_format: 'wav',
        audio_base64: MINIMAL_AUDIO_BASE64,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      console.log('  ✓ Status:', res.status);
      console.log('  ✓ Response:', JSON.stringify(data, null, 2));
      if (data.status === 'success' && (data.result === 'real' || data.result === 'fake')) {
        console.log('  ✓ PASS\n');
      } else {
        console.log('  ✗ Unexpected response format\n');
      }
    } else {
      console.log('  ✗ Status:', res.status);
      console.log('  ✗ Response:', data);
      console.log('  ✗ FAIL\n');
    }
  } catch (err) {
    console.log('  ✗ Error:', err.message);
    console.log('  → Is the server running? Try: npm start\n');
  }

  // Test 2: Missing audio_base64 (should return 400)
  console.log('Test 2: POST /detect-voice (missing audio_base64)...');
  try {
    const res = await fetch(`${BASE_URL}/detect-voice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        language: 'English',
        audio_format: 'wav',
      }),
    });

    const data = await res.json();

    if (res.status === 400 && data.status === 'error') {
      console.log('  ✓ Status:', res.status, '(expected)');
      console.log('  ✓ Message:', data.message);
      console.log('  ✓ PASS\n');
    } else {
      console.log('  ✗ Status:', res.status, '| Expected 400');
      console.log('  ✗ Response:', data);
      console.log('  ✗ FAIL\n');
    }
  } catch (err) {
    console.log('  ✗ Error:', err.message, '\n');
  }

  // Test 3: Missing x-api-key (should return 401)
  console.log('Test 3: POST /detect-voice (missing x-api-key)...');
  try {
    const res = await fetch(`${BASE_URL}/detect-voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'English',
        audio_format: 'wav',
        audio_base64: MINIMAL_AUDIO_BASE64,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      console.log('  ✓ Status:', res.status, '(expected)');
      console.log('  ✓ PASS\n');
    } else {
      console.log('  ✗ Status:', res.status, '| Expected 401');
      console.log('  ✗ Response:', data);
      console.log('  ✗ FAIL\n');
    }
  } catch (err) {
    console.log('  ✗ Error:', err.message, '\n');
  }

  console.log('--- Tests complete ---\n');
}

testDetectVoice();
