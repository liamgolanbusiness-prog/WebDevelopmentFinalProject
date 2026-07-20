const facebook = require('../services/facebook');

// GET /facebook — page showing what ForkFeed has shared to the Facebook Page
exports.page = (req, res) => {
  res.render('facebook', { title: 'Shared to Facebook', configured: facebook.isConfigured() });
};

// GET /api/fb/recent — RECEIVE: read the Page's recent posts (req 33.iv)
exports.recent = async (req, res) => {
  try {
    const posts = await facebook.getRecentPosts(5);
    res.json({ ok: true, data: { pageId: process.env.FB_PAGE_ID, posts } });
  } catch (e) {
    const status = e.notConfigured ? 503 : 502;
    res.status(status).json({ ok: false, error: e.message });
  }
};
