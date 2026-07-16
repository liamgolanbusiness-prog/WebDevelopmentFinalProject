const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/integrationController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /inspiration — the Web Service page (req 33.ii)
router.get('/', requireLogin, ctrl.page);

module.exports = router;
