const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes'); // <-- 1. IMPORT IT

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes); // <-- 2. USE IT

module.exports = router;