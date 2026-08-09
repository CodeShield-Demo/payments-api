'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Allowlist of hostnames that may be fetched for settlement reports.
// Set ALLOWED_SETTLEMENT_HOSTS=host1.example.com,host2.example.com in the environment.
const ALLOWED_SETTLEMENT_HOSTS = (process.env.ALLOWED_SETTLEMENT_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Only allow safe filenames: alphanumerics, hyphens, underscores, and a single extension dot.
  // This prevents shell injection and path traversal without relying on shell escaping.
  if (typeof file !== 'string' || !/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(file)) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  // execFile spawns the process directly (no shell), so no shell metacharacter risk.
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  let parsedUrl;
  try {
    parsedUrl = new URL(target);
  } catch {
    return res.status(400).json({ error: 'invalid URL' });
  }
  // SSRF protection: only allow pre-approved hostnames.
  if (!ALLOWED_SETTLEMENT_HOSTS.includes(parsedUrl.hostname)) {
    return res.status(400).json({ error: 'URL not allowed' });
  }
  // TLS certificate validation is kept enabled (no rejectUnauthorized override).
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
