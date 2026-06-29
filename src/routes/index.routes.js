const express = require('express');
const router = express.Router();

// Landing page. P2 will later turn "/" into the authenticated FEED (req 27),
// behind requireLogin. For now it shows a public welcome page.
router.get('/', (req, res) => {
  res.render('home', { title: 'ForkFeed' });
});

module.exports = router;
