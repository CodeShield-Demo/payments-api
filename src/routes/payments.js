'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Validate: only allow simple filenames (no path separators or shell metacharacters).
  if (!file || !/^[\w\-]+\.\w+$/.test(file)) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  // Use execFile (no shell) with an argument array to prevent command injection.
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  // Validate URL to prevent SSRF: only allow HTTPS and block private/internal addresses.
  let parsed;
  try { parsed = new URL(target); } catch { return res.status(400).json({ error: 'invalid url' }); }
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https urls are allowed' });
  }
  const hostname = parsed.hostname;
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(hostname) || hostname === '::1') {
    return res.status(400).json({ error: 'private addresses are not allowed' });
  }
  // Certificate validation is left at the default (enabled).
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
