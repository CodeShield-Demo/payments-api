'use strict';

const express = require('express');

const router = express.Router();

// Escape HTML special characters to prevent XSS.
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
// Only numeric arithmetic expressions (digits, operators, parentheses) are accepted.
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  if (typeof expr !== 'string' || !/^[\d\s+\-*/.%()]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid formula' });
  }
  // eslint-disable-next-line no-new-func
  const result = new Function('return (' + expr + ')')();
  res.json({ result });
});

// Continue to an internal path after auth — external URLs are not allowed.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  // Block absolute URLs (http://, https://, protocol-relative //, etc.).
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(next) || next.startsWith('//')) {
    return res.status(400).json({ error: 'external redirects are not allowed' });
  }
  res.redirect(next);
});

module.exports = router;
