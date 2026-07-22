'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const STATEMENTS_DIR = path.join(__dirname, '..', '..', 'statements');

// Download a customer statement by file name.
router.get('/statement', (req, res) => {
  const name = req.query.name;
  const full = path.resolve(STATEMENTS_DIR, name);
  // Prevent path traversal: resolved path must stay inside STATEMENTS_DIR.
  if (!full.startsWith(STATEMENTS_DIR + path.sep) && full !== STATEMENTS_DIR) {
    return res.status(400).json({ error: 'invalid filename' });
  }
  fs.readFile(full, 'utf8', (err, data) => {
    if (err) return res.status(404).json({ error: 'not found' });
    res.type('text/plain').send(data);
  });
});

module.exports = router;
