const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/groupController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — manager-only extended member search inside a group (req 26).
router.get('/groups/:id/members/search', requireLogin, ctrl.managerMemberSearch);

module.exports = router;
