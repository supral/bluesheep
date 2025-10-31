// src/routes/index.js
const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
const teacherRoutes = require('./teacher.routes');
const studentRoutes = require('./student.routes');
const courseRoutes = require('./course.routes');
const webhookRoutes = require('./webhook.routes');

const router = express.Router();

/**
 * Main application routes.
 * All API endpoints will be prefixed with the paths defined here.
 */

// Authentication routes (e.g., /api/v1/auth/login)
router.use('/auth', authRoutes);

// Admin-specific routes (e.g., /api/v1/admin/users)
router.use('/admin', adminRoutes);

// Teacher-specific routes (e.g., /api/v1/teacher/courses)
router.use('/teacher', teacherRoutes);

// Student-specific routes (e.g., /api/v1/student/enrollments)
router.use('/student', studentRoutes);

// Public course catalog routes (e.g., /api/v1/courses)
router.use('/courses', courseRoutes);

// Webhook routes for payment providers (e.g., /api/v1/webhooks/stripe)
router.use('/webhooks', webhookRoutes);

module.exports = router;