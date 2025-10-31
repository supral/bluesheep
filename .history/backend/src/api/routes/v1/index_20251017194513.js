// src/routes/v1/index.js
const express = require('express');
const authRoutes = require('./auth.routes');

const router = express.Router();

router.use('/auth', authRoutes);

module.exports = router;