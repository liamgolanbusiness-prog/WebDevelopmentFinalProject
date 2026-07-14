const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/userController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /users
router.get('/', requireLogin, ctrl.list);
router.get('/:id', requireLogin, ctrl.show);

module.exports = router;
