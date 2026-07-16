const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/searchController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — the two advanced searches (req 23), JSON: { ok, data } | { ok, error }.
// /groups/search also backs the simple search box on the /groups page (q only).
router.get('/posts/search', requireLogin, ctrl.posts);
router.get('/groups/search', requireLogin, ctrl.groups);

module.exports = router;
