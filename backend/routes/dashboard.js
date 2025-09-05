// routes/dashboard.js
const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { getDashboardSummary } = require('../controller/dashboardSummary');

router.get('/summary', authenticate, getDashboardSummary);

module.exports = router;