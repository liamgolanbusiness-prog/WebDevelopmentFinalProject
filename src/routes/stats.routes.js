const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/statsController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /stats
router.get('/', requireLogin, ctrl.page);

module.exports = router;
