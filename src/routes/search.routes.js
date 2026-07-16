const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/searchController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /search — the advanced search UI (req 23).
router.get('/', requireLogin, ctrl.page);

module.exports = router;
