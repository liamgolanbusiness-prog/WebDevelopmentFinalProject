const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/statsController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — the two aggregation endpoints that feed the D3 charts (req 24 + 33.i).
router.get('/stats/posts-per-day', requireLogin, ctrl.postsPerDay);
router.get('/stats/posts-by-type', requireLogin, ctrl.postsByType);

module.exports = router;
