const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/userController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /profile — always the CURRENT user (owner-only by definition).
router.get('/edit', requireLogin, ctrl.showEditProfile);
router.put(
  '/',
  requireLogin,
  body('displayName').trim().isLength({ max: 40 }).withMessage('Display name is too long (max 40).'),
  body('bio').trim().isLength({ max: 300 }).withMessage('Bio is too long (max 300).'),
  ctrl.updateProfile
);
router.post('/delete', requireLogin, ctrl.deleteAccount);

module.exports = router;
