// src/routes/v1/index.js
const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
// ...and so on

const router = express.Router();

// "Direct '/auth' traffic to the auth office."
router.use('/auth', authRoutes);

// "Direct '/admin' traffic to the admin office."
router.use('/admin', adminRoutes);

module.exports = router;