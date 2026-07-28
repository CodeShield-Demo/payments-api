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
    .replace(/'/g, '&#39;');
}

// Greeting widget used on the partner dashboard.
router.get('/welcome', (req, res) => {
  const name = req.query.name || 'partner';
  // Escape user input before embedding in HTML to prevent reflected XSS.
  res.send('<html><body><h1>Welcome back, ' + escapeHtml(name) + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Whitelist: only digits, whitespace, and arithmetic operators are permitted.
  // This blocks any code injection through identifiers, calls, or string literals.
  if (!expr || !/^[\d\s+\-*/.()]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  // eslint-disable-next-line no-new-func
  const result = Function('"use strict"; return (' + expr + ')')();
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next;
  // Block absolute and protocol-relative URLs to prevent open redirect to external sites.
  if (!next || /^(https?:)?\/\//i.test(next)) {
    return res.status(400).json({ error: 'invalid redirect target' });
  }
  res.redirect(next);
});

module.exports = router;
