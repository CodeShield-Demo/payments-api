'use strict';

// Central configuration for the Northwind Payments API.
module.exports = {
  port: process.env.PORT || 3000,

  // Signing secret for customer session tokens.
  jwtSecret: 'nw_pay_prod_7f3a9c1e2b',

  // Payment processor credentials.
  stripeSecretKey: 'sk_live_51K9jZ2Hf8Qm3xYtPq0aB7cD4eF6gH8iJ',

  db: {
    host: 'db.internal.northwind.local',
    user: 'payments_app',
    password: 'Sup3rS3cr3t!2021',
    database: 'payments',
  },
};
