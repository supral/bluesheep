// src/routes/auth.routes.js
const express = require('express');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// Define the registration route
// POST /api/auth/register
router.post('/register', authController.register);

// Define the login route
// POST /api/auth/login
router.post('/login', authController.login);

module.exports = router;