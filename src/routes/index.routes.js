const express = require('express');
const router = express.Router();
const feedCtrl = require('../controllers/feedController');

// "/" is the public landing page when logged out, and the personalized
// feed (req 27: own + friends' + joined groups' posts) when logged in.
router.get('/', (req, res, next) => {
  if (!req.session.user) return res.render('home', { title: 'ForkFeed' });
  feedCtrl.index(req, res, next);
});

module.exports = router;
