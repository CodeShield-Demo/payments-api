'use strict';

const express = require('express');
const { execFile } = require('child_process');
const path = require('path');
const axios = require('axios');
const https = require('https');

const router = express.Router();

// Allowlist of partner bank hostnames permitted for settlement reports.
const ALLOWED_SETTLEMENT_HOSTS = (process.env.ALLOWED_SETTLEMENT_HOSTS || '').split(',').filter(Boolean);

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Accept only safe filenames (alphanumerics, hyphens, underscores, one dot for extension).
  const safeName = path.basename(String(file));
  if (!/^[\w\-]+\.\w+$/.test(safeName)) {
    return res.status(400).json({ error: 'invalid filename' });
  }
  // Use execFile (no shell) to prevent command injection.
  execFile('wkhtmltopdf', ['invoices/' + safeName, 'receipts/out.pdf'], (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  // Validate URL scheme and hostname to prevent SSRF.
  let parsed;
  try { parsed = new URL(target); } catch (_) {
    return res.status(400).json({ error: 'invalid url' });
  }
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https allowed' });
  }
  if (ALLOWED_SETTLEMENT_HOSTS.length && !ALLOWED_SETTLEMENT_HOSTS.includes(parsed.hostname)) {
    return res.status(400).json({ error: 'host not allowed' });
  }
  const agent = new https.Agent({ rejectUnauthorized: true });
  const resp = await axios.get(target, { httpsAgent: agent });
  res.json({ report: resp.data });
});

module.exports = router;
