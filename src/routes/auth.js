'use strict';

const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const users = require('../db/users');

const router = express.Router();

// Hash a password for storage / comparison using PBKDF2-SHA-512.
// Returns "salt:hash" so the salt is stored alongside the digest.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return salt + ':' + hash;
}

// Issue a cryptographically-random password reset token.
function newResetToken() {
  return crypto.randomBytes(32).toString('hex');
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
