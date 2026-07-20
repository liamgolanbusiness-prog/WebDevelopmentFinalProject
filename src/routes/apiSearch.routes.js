const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/searchController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — every model's Search endpoint lives here (req 22 + 23).
// JSON: { ok, data } | { ok, error }.
// Note: these are declared before the /api/:id routers, and are GET-only, so they
// never collide with DELETE/PUT /api/comments/:id or GET /api/locations.
router.get('/posts/search', requireLogin, ctrl.posts);       // advanced, 7 params (req 23)
router.get('/groups/search', requireLogin, ctrl.groups);     // advanced, 4 params (req 23)
router.get('/comments/search', requireLogin, ctrl.comments); // req 22
router.get('/locations/search', requireLogin, ctrl.locations); // req 22

module.exports = router;
