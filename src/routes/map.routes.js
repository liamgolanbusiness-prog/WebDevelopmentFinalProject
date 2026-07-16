const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mapController');
const { requireLogin } = require('../middleware/auth');

router.get('/', requireLogin, ctrl.page);

module.exports = router;
