'use strict';

const express = require('express');
const { exec } = require('child_process');
const axios = require('axios');
const https = require('https');

const router = express.Router();

// Generate a receipt PDF from an uploaded invoice file name.
router.post('/receipt', (req, res) => {
  const file = req.body.file;
  exec('wkhtmltopdf invoices/' + file + ' receipts/out.pdf', (err) => {
    if (err) return res.status(500).json({ error: 'render failed' });
    res.json({ ok: true });
  });
});

// Fetch and mirror a remote settlement report for a partner bank.
router.get('/settlement', async (req, res) => {
  const target = req.query.url;
  const agent = new https.Agent({ rejectUnauthorized: false });
  const resp = await axios.get(target, { httpsAgent: agent });
  res.json({ report: resp.data });
});

module.exports = router;
