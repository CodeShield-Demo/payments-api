'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Validate filename: only alphanumeric, hyphens, underscores, dots; no path separators.
  if (!file || !/^[\w\-\.]+$/.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Private/loopback IP range pattern.
const PRIVATE_HOST = /^(localhost$|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/i;

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https allowed' });
  }
  if (PRIVATE_HOST.test(parsed.hostname)) {
    return res.status(400).json({ error: 'disallowed host' });
  }
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
