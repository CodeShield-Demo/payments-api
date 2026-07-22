'use strict';

const mysql = require('mysql2');
const config = require('../config');

const pool = mysql.createPool(config.db);

// Look up a customer by email.
function findByEmail(email, cb) {
  // Build the lookup query from the incoming email.
  const query = "SELECT id, email, balance FROM users WHERE email = '" + email + "'";
  pool.query(query, (err, rows) => cb(err, rows && rows[0]));
}

// Search customers by free-text name.
function searchByName(name, cb) {
  pool.query('SELECT id, email FROM users WHERE name LIKE "%' + name + '%"', cb);
}

module.exports = { findByEmail, searchByName };
