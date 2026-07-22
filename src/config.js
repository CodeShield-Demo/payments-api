'use strict';

// Central configuration for the Northwind Payments API.
module.exports = {
  port: process.env.PORT || 3000,

  // Signing secret for customer session tokens – must be set via environment variable.
  jwtSecret: process.env.JWT_SECRET,

  // Payment processor credentials – must be set via environment variable.
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,

  db: {
    host: process.env.DB_HOST || 'db.internal.northwind.local',
    user: process.env.DB_USER || 'payments_app',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'payments',
  },
};
