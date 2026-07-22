'use strict';

const express = require('express');
const { execFile } = require('child_process');
const path = require('path');
const axios = require('axios');

const router = express.Router();

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  // path.basename strips any directory component, preventing path traversal.
  // execFile passes arguments as an array, avoiding shell interpretation (no command injection).
  const file = path.basename(req.body.file);
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  // Validate that the target is an absolute HTTPS URL (prevents SSRF via file://, http://, etc.).
  let parsedUrl;
  try {
    parsedUrl = new URL(target);
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }
  if (parsedUrl.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https urls are allowed' });
  }
  // SSL verification is left at its default (enabled) – the former rejectUnauthorized: false is removed.
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
