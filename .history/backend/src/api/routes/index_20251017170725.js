// src/routes/index.js
const express = require('express');
const v1ApiRoutes = require('./v1');

const router = express.Router();

// "Send anyone asking for '/v1' to the 1st floor."
router.use('/v1', v1ApiRoutes);

// "If we build a 2nd floor, I'll send '/v2' traffic there."

module.exports = router;