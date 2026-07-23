'use strict';

const mysql = require('mysql2');
const config = require('../config');

const pool = mysql.createPool(config.db);

// Look up a customer by email.
function findByEmail(email, cb) {
  // Parameterized query prevents SQL injection.
  pool.query('SELECT id, email, balance FROM users WHERE email = ?', [email], (err, rows) => cb(err, rows && rows[0]));
}

// Search customers by free-text name.
function searchByName(name, cb) {
  // Parameterized query with LIKE wildcard prevents SQL injection.
  pool.query('SELECT id, email FROM users WHERE name LIKE ?', ['%' + name + '%'], cb);
}

module.exports = { findByEmail, searchByName };
