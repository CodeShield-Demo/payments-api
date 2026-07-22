'use strict';

const express = require('express');

const router = express.Router();

// Escape user-controlled text before inserting into HTML (prevents reflected XSS).
function escapeHtml(s) {
  return String(s)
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

// Evaluate a saved report formula (e.g. "0.03 * 5000").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  // Whitelist: only digits, arithmetic operators, spaces, dots, and parentheses are allowed.
  // This prevents code injection while still supporting numeric report formulas.
  if (typeof expr !== 'string' || !/^[\d\s+\-*/().]+$/.test(expr)) {
    return res.status(400).json({ error: 'invalid formula' });
  }
  // eslint-disable-next-line no-new-func
  const result = Function('"use strict"; return (' + expr + ')')();
  res.json({ result });
});

// Continue to an internal partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  // Only allow relative redirects (same-origin) to prevent open-redirect abuse.
  try {
    const u = new URL(next, 'http://localhost');
    if (u.origin !== 'http://localhost') {
      return res.status(400).json({ error: 'external redirects not allowed' });
    }
    res.redirect(u.pathname + u.search + u.hash);
  } catch {
    return res.status(400).json({ error: 'invalid redirect' });
  }
});

module.exports = router;
