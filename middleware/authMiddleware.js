/**
 * Authentication middleware - validates x-api-key header against configured API key.
 * Returns 401 if the header is missing or does not match.
 */

const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const expectedKey = process.env.API_KEY || process.env.GUVI_API_KEY;

  // Server must have API key configured
  if (!expectedKey) {
    return res.status(500).json({
      status: 'error',
      message: 'Server configuration error: API_KEY or GUVI_API_KEY not set in environment',
    });
  }

  // Reject missing or invalid API key
  if (!apiKey || apiKey !== expectedKey) {
    return res.status(401).json({
      status: 'error',
      message: 'Unauthorized: Invalid or missing x-api-key header',
    });
  }

  next();
};

module.exports = { validateApiKey };
