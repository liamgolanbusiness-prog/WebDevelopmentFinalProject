const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/groupController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — group Ajax search (JSON shape: { ok, data } | { ok, error }).
router.get('/groups/search', requireLogin, ctrl.searchApi);

module.exports = router;
