// src/routes/index.js
const express = require('express');
const v1ApiRoutes = require('./v1'); // Points to the /v1 subfolder

const router = express.Router();

// Directs any request starting with /v1 to the v1 router
router.use('/v1', v1ApiRoutes);

// If you create a v2 in the future, you'll add it here.
// const v2ApiRoutes = require('./v2');
// router.use('/v2', v2ApiRoutes);

module.exports = router;