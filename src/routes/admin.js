'use strict';

const express = require('express');

const router = express.Router();

// Escape special HTML characters to prevent XSS.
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
  const name = escapeHtml(req.query.name || 'partner');
  res.send('<html><body><h1>Welcome back, ' + name + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Allow only arithmetic expressions (digits, operators, parentheses, dots, spaces).
  if (!/^[\d\s+\-*/().]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  // eslint-disable-next-line no-eval
  const result = eval(expr);
  res.json({ result });
});

// Continue to an internal partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next;
  // Only allow relative (same-origin) paths to prevent open redirect.
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return res.redirect('/');
  }
  res.redirect(next);
});

module.exports = router;
