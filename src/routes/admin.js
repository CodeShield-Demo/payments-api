'use strict';

const express = require('express');

const router = express.Router();

// Escape HTML special characters to prevent reflected XSS.
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Greeting widget used on the partner dashboard.
router.get('/welcome', (req, res) => {
  const name = req.query.name || 'partner';
  // escapeHtml prevents reflected XSS from the name parameter.
  res.send('<html><body><h1>Welcome back, ' + escapeHtml(name) + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Only allow digits, whitespace, and basic arithmetic operators/parentheses —
  // no letters means no identifiers, property access, or built-ins, preventing code injection.
  if (typeof expr !== 'string' || !/^[\d\s+\-*/().]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  let result;
  try {
    // Safe: the regex above ensures expr contains only numeric/operator characters.
    // eslint-disable-next-line no-new-func
    result = Function('"use strict"; return (' + expr + ')')();
  } catch (e) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next;
  // Only allow same-origin relative paths (must start with '/' but not '//')
  // to prevent open redirect to arbitrary external URLs.
  if (!next || typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) {
    return res.status(400).json({ error: 'invalid redirect target' });
  }
  res.redirect(next);
});

module.exports = router;
