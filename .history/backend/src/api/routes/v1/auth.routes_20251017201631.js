const express = require('express');
const authController = require('../../../api/controllers/auth.controller');

const router = express.Router();

// This now points to the real registration logic
router.post('/register', authController.register);

// This now points to the real login logic
router.post('/login', authController.login);

module.exports = router;