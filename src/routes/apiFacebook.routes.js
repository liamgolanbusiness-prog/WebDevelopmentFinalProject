const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/facebookController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — reads the Page's posts back from the Graph API (req 33.iv).
router.get('/fb/recent', requireLogin, ctrl.recent);

module.exports = router;
