const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/userController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — P1's user-related Ajax endpoints (JSON shape: { ok, data } | { ok, error }).
router.get('/users/search', requireLogin, ctrl.searchApi);
router.post('/friends/:id', requireLogin, ctrl.addFriend);
router.delete('/friends/:id', requireLogin, ctrl.removeFriend);

module.exports = router;
