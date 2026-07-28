'use strict';

const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const users = require('../db/users');

const router = express.Router();

// Hash a password for storage / comparison.
// Uses SHA-256 instead of the broken MD5 algorithm.
// For new systems, prefer a dedicated KDF such as bcrypt or argon2.
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Issue a password reset token.
function newResetToken() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  users.findByEmail(email, (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'invalid credentials' });
    const token = jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret);
    res.json({ token });
  });
});

router.post('/reset', (req, res) => {
  const token = newResetToken();
  // Store token and email out of band, then confirm.
  res.json({ reset: token });
});

module.exports = { router, hashPassword };
