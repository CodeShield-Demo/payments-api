'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Allow only simple filenames (alphanumerics, hyphens, underscores, one extension).
  // Rejects path separators and shell metacharacters, preventing command injection.
  if (!file || !/^[\w\-]+\.\w+$/.test(file)) {
    return res.status(400).json({ error: 'invalid filename' });
  }
  // execFile does not invoke a shell, so shell metacharacters in arguments are harmless.
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Regex covering loopback, private ranges, link-local, and internal TLDs.
const BLOCKED_HOST = /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|169\.254\.\d+\.\d+|\[::1\])$/i;

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }
  // Enforce HTTPS only to prevent cleartext data exposure.
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https urls are permitted' });
  }
  // Block requests to private/internal network destinations (SSRF prevention).
  if (BLOCKED_HOST.test(parsed.hostname) ||
      parsed.hostname.endsWith('.internal') ||
      parsed.hostname.endsWith('.local')) {
    return res.status(400).json({ error: 'url not permitted' });
  }
  // Certificate validation left at default (true) — removed rejectUnauthorized: false.
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
