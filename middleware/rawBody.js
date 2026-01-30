/**
 * Raw Body Middleware
 *
 * Captures the raw request body before express.json() parses it.
 * This is required for WPForms webhook signature verification,
 * which needs the exact raw body to calculate the HMAC signature.
 *
 * The raw body is stored in req.rawBody for use in signature verification.
 */

module.exports = (req, res, next) => {
  // Only capture raw body for POST requests to the webhook endpoint
  if (req.method === 'POST' && req.path.includes('/contactforms')) {
    let data = '';

    req.on('data', (chunk) => {
      data += chunk.toString();
    });

    req.on('end', () => {
      req.rawBody = data;
      next();
    });
  } else {
    next();
  }
};
