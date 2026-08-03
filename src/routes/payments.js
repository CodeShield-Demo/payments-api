'use strict';

const express = require('express');
const { execFile } = require('child_process');
const axios = require('axios');

const router = express.Router();

// Allowed hostname suffix for settlement report fetches (SSRF allowlist).
const ALLOWED_SETTLEMENT_HOST_SUFFIX = process.env.SETTLEMENT_HOST_SUFFIX || '.northwind.local';

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  // Reject filenames containing path separators or shell metacharacters.
  if (!file || !/^[\w.-]+$/.test(file)) {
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
  // Only allow HTTPS to approved partner hostnames.
  if (parsed.protocol !== 'https:') {
    return res.status(400).json({ error: 'only https allowed' });
  }
  if (!parsed.hostname.endsWith(ALLOWED_SETTLEMENT_HOST_SUFFIX)) {
    return res.status(400).json({ error: 'target host not allowed' });
  }
  const resp = await axios.get(target);
  res.json({ report: resp.data });
});

module.exports = router;
