const express = require('express');
// We will create the controller file next
// const authController = require('../../controllers/auth.controller');

const router = express.Router();

// Placeholder routes for now
router.post('/register', (req, res) => res.send('Register route works!'));
router.post('/login', (req, res) => res.send('Login route works!'));

// router.post('/register', authController.register);
// router.post('/login', authController.login);

module.exports = router;