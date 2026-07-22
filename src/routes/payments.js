'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Allowlist of hostnames that /settlement may fetch from.
// Populate ALLOWED_SETTLEMENT_HOSTS as a comma-separated env var in production.
const ALLOWED_SETTLEMENT_HOSTS = (process.env.ALLOWED_SETTLEMENT_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Reject any name that isn't a simple filename (no path separators or shell metacharacters).
  if (!file || !/^[\w\-\.]+$/.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  // Use execFile (no shell) with arguments passed as an array to prevent injection.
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
  // Restrict to HTTPS and to an explicit allowlist to prevent SSRF.
  if (parsed.protocol !== 'https:' || !ALLOWED_SETTLEMENT_HOSTS.includes(parsed.hostname)) {
    return res.status(400).json({ error: 'url not allowed' });
  }
  // TLS verification is left at its secure default (rejectUnauthorized: true).
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
