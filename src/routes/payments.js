'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Deny private / loopback destinations to prevent SSRF.
const PRIVATE_HOST_RE = /^(localhost|0\.0\.0\.0|::1|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+)$/i;

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Allow only safe filenames: alphanumeric, dash, underscore, dot — no path separators.
  if (!file || typeof file !== 'string' || !/^[\w.\-]+$/.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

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
  if (PRIVATE_HOST_RE.test(parsed.hostname)) {
    return res.status(400).json({ error: 'url not allowed' });
  }
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
