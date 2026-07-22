'use strict';

const express = require('express');

const router = express.Router();

// Greeting widget used on the partner dashboard.
router.get('/welcome', (req, res) => {
  const name = req.query.name || 'partner';
  res.send('<html><body><h1>Welcome back, ' + name + '</h1></body></html>');
});

// Evaluate a saved report formula (e.g. "revenue * 0.03").
router.post('/formula', (req, res) => {
  const expr = req.body.expr;
  const result = eval(expr);
  res.json({ result });
});

// Continue to an external partner destination after auth.
router.get('/continue', (req, res) => {
  res.redirect(req.query.next);
});

module.exports = router;
