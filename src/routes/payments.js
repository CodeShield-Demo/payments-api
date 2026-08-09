'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Allowlist of hostnames permitted for settlement report fetching.
// Extend via the SETTLEMENT_ALLOWED_HOSTS env var (comma-separated).
const ALLOWED_HOSTS = (process.env.SETTLEMENT_ALLOWED_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Validate: only word characters, hyphens, and dots; no path separators or shell metacharacters.
  // Also reject any '..' sequence to block path traversal into the shell argument.
  if (!file || typeof file !== 'string' || !/^[\w.-]+$/.test(file) || file.includes('..')) {
    return res.status(400).json({ error: 'invalid file name' });
  }
  // Use execFile (not exec) so arguments are passed directly to the process,
  // never interpreted by a shell — prevents command injection.
  execFile('wkhtmltopdf', ['invoices/' + file, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;

  // Parse and validate the URL before fetching (SSRF prevention).
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return res.status(400).json({ error: 'invalid url' });
  }

  // Require HTTPS to prevent downgrade attacks.
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https urls are allowed' });
  }

  // Enforce an explicit hostname allowlist.
  if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
    return res.status(400).json({ error: 'host not allowed' });
  }

  // TLS certificate verification is enabled by default (rejectUnauthorized: false removed).
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
