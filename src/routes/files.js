'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const STATEMENTS_DIR = path.join(__dirname, '..', '..', 'statements');

// Download a customer statement by file name.
router.get('/statement', (req, res) => {
  const name = req.query.name;
  if (!name) return res.status(400).json({ error: 'missing name' });
  // Resolve to an absolute path and ensure it stays within STATEMENTS_DIR.
  const full = path.resolve(STATEMENTS_DIR, name);
  if (full !== STATEMENTS_DIR && !full.startsWith(STATEMENTS_DIR + path.sep)) {
    return res.status(400).json({ error: 'invalid path' });
  }
  fs.readFile(full, 'utf8', (err, data) => {
    if (err) return res.status(404).json({ error: 'not found' });
    res.type('text/plain').send(data);
  });
});

module.exports = router;
