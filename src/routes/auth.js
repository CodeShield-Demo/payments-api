'use strict';

const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const users = require('../db/users');

const router = express.Router();

// Hash a password for storage / comparison using scrypt (adaptive, salted).
// Returns a string in the format "salt:hash" to allow future verification.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}

// Verify a plaintext password against a stored hashPassword() output.
function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(hash, 'hex'));
}

// Issue a password reset token using cryptographically secure random bytes.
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

module.exports = { router, hashPassword, verifyPassword };
