const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/facebookController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /facebook — shows what we've broadcast to the Page (req 33.iv)
router.get('/', requireLogin, ctrl.page);

module.exports = router;
