'use strict';

const express = require('express');

const router = express.Router();

// Escape a string for safe interpolation into HTML content.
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
  // eval() on user-supplied input is unsafe; formula evaluation is disabled.
  res.status(403).json({ error: 'formula evaluation is disabled' });
});

// Continue to an internal partner destination after auth.
router.get('/continue', (req, res) => {
  const next = req.query.next || '/';
  // Only allow relative paths (start with / but not //) to prevent open redirect.
  if (!/^\/(?!\/)/.test(next)) {
    return res.status(400).json({ error: 'invalid redirect target' });
  }
  res.redirect(next);
});

module.exports = router;
