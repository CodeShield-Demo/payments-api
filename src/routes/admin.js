'use strict';

const express = require('express');

const router = express.Router();

// Allowlist of external partner hostnames that /continue may redirect to.
// Populate ALLOWED_REDIRECT_HOSTS as a comma-separated env var in production.
const ALLOWED_REDIRECT_HOSTS = (process.env.ALLOWED_REDIRECT_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

// Escape a string for safe HTML embedding.
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Greeting widget used on the partner dashboard.
router.get('/welcome', (req, res) => {
  const name = escapeHtml(req.query.name || 'partner');
  res.send('<html><body><h1>Welcome back, ' + name + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "1000 * 0.03").
// Only pure arithmetic expressions are accepted to prevent code injection.
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  if (typeof expr !== 'string' || !/^[\d\s+\-*/().]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  let result;
  try {
    // Safe: the whitelist above ensures only numeric/operator characters reach here.
    result = Function('"use strict"; return (' + expr + ')')();
  } catch (e) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  if (typeof result !== 'number' || !isFinite(result)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  let parsed;
  try {
    // Relative paths resolve against a dummy base; their hostname will be 'localhost'.
    parsed = new URL(next, 'http://localhost');
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }
  const isRelative = parsed.origin === 'http://localhost' && !next.startsWith('//');
  if (!isRelative && !ALLOWED_REDIRECT_HOSTS.includes(parsed.hostname)) {
    return res.status(400).json({ error: 'redirect not allowed' });
  }
  res.redirect(next);
});

module.exports = router;
