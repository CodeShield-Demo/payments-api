'use strict';

const express = require('express');

const router = express.Router();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Greeting widget used on the partner dashboard.
router.get('/welcome', (req, res) => {
  const name = escapeHtml(req.query.name || 'partner');
  res.send('<html><body><h1>Welcome back, ' + name + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Whitelist: only digits, arithmetic operators, decimals, parentheses and spaces.
  if (!expr || !/^[\d\s+\-*/.()\n]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  // eslint-disable-next-line no-new-func
  const result = Function('"use strict"; return (' + expr + ')')();
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  // Only allow same-origin relative paths; reject protocol-relative and absolute URLs.
  if (!next.startsWith('/') || next.startsWith('//')) {
    return res.redirect('/');
  }
  res.redirect(next);
});

module.exports = router;
