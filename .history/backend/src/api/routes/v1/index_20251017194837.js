// src/routes/v1/index.js
const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
// ...and so on

const router = express.Router();

// Directs /auth traffic to the auth.routes.js file
router.use('/auth', authRoutes);

// Directs /admin traffic to the admin.routes.js file
router.use('/admin', adminRoutes);

module.exports = router;
This separation is crucial for keepi