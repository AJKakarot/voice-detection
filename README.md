# Voice Detection API

Node.js Express API that detects whether an audio file contains real speech. Uses `openai/whisper-large-v3` via Replicate (ASR): speech detected → "real", silent/empty → "fake".

## Project Structure (MVC)

```
├── server.js              # Entry point, Express app setup
├── middleware/
│   └── authMiddleware.js  # x-api-key validation
├── routes/
│   └── detectVoice.js     # POST /detect-voice route
├── controllers/
│   └── detectVoiceController.js  # Request handling, validation
├── services/
│   └── voiceDetectionService.js  # AI inference logic
├── .env.example
└── package.json
```

## Run Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set:

- `API_KEY` – Any string; clients send this in the `x-api-key` header
- **Voice detection** (choose one):
  - `FAL_KEY` – [Fal.ai](https://fal.ai/dashboard/keys) (free credits for new users)
  - `REPLICATE_API_TOKEN` – [Replicate](https://replicate.com/account/api-tokens) (requires billing)
  - `DEMO_MODE=true` – Mock response for testing without any API

### 3. Start the server

```bash
npm start
```

Server runs at `http://localhost:3000` (or the port in `PORT`).

## API Reference

### POST /detect-voice

Detects whether audio is real or AI-generated.

**Headers**

| Header        | Required | Description                    |
|---------------|----------|--------------------------------|
| `x-api-key`   | Yes      | API key (must match `API_KEY`) |
| `Content-Type`| Yes      | `application/json`             |

**Request body**

```json
{
  "audio_base64": "<base64-encoded-audio-string>"
}
```

**Success response (200)**

```json
{
  "status": "success",
  "result": "real",
  "confidence": 0.98
}
```

**Error responses**

| Status | Body example                                      |
|--------|---------------------------------------------------|
| 400    | `{ "status": "error", "message": "Missing required field: audio_base64..." }` |
| 401    | `{ "status": "error", "message": "Unauthorized: Invalid or missing x-api-key header" }` |
| 500    | `{ "status": "error", "message": "Internal server error" }` |

## Postman Test Example

### 1. Create a new request

- **Method:** POST  
- **URL:** `http://localhost:3000/detect-voice`

### 2. Headers

| Key           | Value             |
|---------------|-------------------|
| `x-api-key`   | `your_api_key_here` |
| `Content-Type`| `application/json` |

### 3. Body

- Type: **raw**
- Format: **JSON**

```json
{
  "audio_base64": "UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="
}
```

> Use a real Base64-encoded WAV/MP3 string for valid results. The example above is a minimal placeholder.

### 4. Expected response

```json
{
  "status": "success",
  "result": "real",
  "confidence": 0.98
}
```

### 5. Test missing audio (400)

Body:

```json
{}
```

Expected:

```json
{
  "status": "error",
  "message": "Missing required field: audio_base64. Send Base64-encoded audio in JSON body."
}
```

### 6. Test missing API key (401)

Remove the `x-api-key` header and send any body. Expected:

```json
{
  "status": "error",
  "message": "Unauthorized: Invalid or missing x-api-key header"
}
```

## Health Check

```bash
curl http://localhost:3000/health
```

Response:

```json
{
  "status": "ok",
  "message": "Voice Detection API is running"
}
```
