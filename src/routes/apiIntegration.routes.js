const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/integrationController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — proxies our query to TheMealDB and returns the mapped result (req 33.ii).
router.get('/inspiration', requireLogin, ctrl.inspiration);

module.exports = router;
