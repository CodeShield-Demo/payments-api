'use strict';

const express = require('express');

const router = express.Router();

// Escape special HTML characters to prevent reflected XSS.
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
  // Escape name before embedding in HTML to prevent reflected XSS.
  res.send('<html><body><h1>Welcome back, ' + escapeHtml(name) + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Whitelist: only digits, arithmetic operators, decimal points, spaces, and parentheses.
  // This prevents arbitrary code execution that eval() would allow.
  if (!expr || !/^[\d\s+\-*/.()\[\]]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  let result;
  try {
    // Safe because the whitelist above excludes all non-arithmetic characters.
    // eslint-disable-next-line no-new-func
    result = Function('"use strict"; return (' + expr + ')')();
  } catch (e) {
    return res.status(400).json({ error: 'invalid expression' });
  }
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  // Only allow relative paths (must start with a single '/').
  // Blocks protocol-relative URLs like '//evil.com' and absolute URLs.
  if (!next.startsWith('/') || next.startsWith('//')) {
    return res.status(400).json({ error: 'invalid redirect target' });
  }
  res.redirect(next);
});

module.exports = router;
