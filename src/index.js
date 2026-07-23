'use strict';

const express = require('express');
const config = require('./config');
const users = require('./db/users');
const auth = require('./routes/auth');
const payments = require('./routes/payments');
const files = require('./routes/files');
const admin = require('./routes/admin');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/auth', auth.router);
app.use('/payments', payments);
app.use('/files', files);
app.use('/admin', admin);

// Escape HTML special characters to prevent reflected XSS.
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Customer search endpoint (reflects the query back in the response).
app.get('/search', (req, res) => {
  const q = req.query.q || '';
  users.searchByName(q, (err, rows) => {
    if (err) return res.status(500).json({ error: 'search failed' });
    // escapeHtml prevents reflected XSS from the q parameter.
    res.send('<p>Results for ' + escapeHtml(q) + '</p>' + JSON.stringify(rows || []));
  });
});

app.listen(config.port, () => {
  console.log('payments-api listening on ' + config.port);
});
