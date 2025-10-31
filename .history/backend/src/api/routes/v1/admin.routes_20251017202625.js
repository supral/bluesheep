// src/api/routes/v1/admin.routes.js
const express = require('express');
const adminController = require('../../../controllers/admin.controller');
const { protect, restrictTo } = require('../../../../middlewares/auth.middleware');

const router = express.Router();

// Apply the 'protect' and 'restrictTo' middleware to this route
router.get('/users', protect, restrictTo('admin'), adminController.getAllUsers);

module.exports = router;