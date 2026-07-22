'use strict';

const express = require('express');

const router = express.Router();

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
  res.send('<html><body><h1>Welcome back, ' + escapeHtml(name) + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
// Only pure numeric expressions (digits, whitespace, +−*/() and .) are accepted.
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  if (typeof expr !== 'string' || !/^[\d\s+\-*/().]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  // eslint-disable-next-line no-new-func
  const result = new Function('return ' + expr)();
  res.json({ result });
});

// Continue to an internal destination after auth; external URLs are rejected.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  if (/^https?:\/\//i.test(next)) {
    return res.status(400).json({ error: 'external redirects not allowed' });
  }
  res.redirect(next);
});

module.exports = router;
