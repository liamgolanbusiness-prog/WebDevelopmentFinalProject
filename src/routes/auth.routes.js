const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');

const router = express.Router();

router.get('/register', ctrl.showRegister);
router.post(
  '/register',
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  ctrl.register
);

router.get('/login', ctrl.showLogin);
router.post(
  '/login',
  body('username').trim().notEmpty().withMessage('Username is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
  ctrl.login
);

router.post('/logout', ctrl.logout);

module.exports = router;
