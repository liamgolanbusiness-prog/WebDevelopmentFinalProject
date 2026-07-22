const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/mapController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — food-spot CRUD (req 33.iii), JSON: { ok, data } | { ok, error }.
router.get('/locations', requireLogin, ctrl.list);
router.post(
  '/locations',
  requireLogin,
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('address').trim().notEmpty().withMessage('Address is required.'),
  body('lat').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90.'),
  body('lng').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180.'),
  ctrl.create
);
router.put(
  '/locations/:id',
  requireLogin,
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('address').trim().notEmpty().withMessage('Address is required.'),
  body('lat').optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90.'),
  body('lng').optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180.'),
  ctrl.update
);
router.delete('/locations/:id', requireLogin, ctrl.remove);

module.exports = router;
