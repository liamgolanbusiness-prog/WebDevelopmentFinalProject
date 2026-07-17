const Post = require('../models/Post');

// GET /stats — the charts page (req 33.i)
exports.page = (req, res) => {
  res.render('stats', { title: 'Statistics' });
};

// GET /api/stats/posts-per-day
// AGGREGATION #1 (req 24): $group posts by calendar day.
exports.postsPerDay = async (req, res) => {
  try {
    const rows = await Post.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]);
    res.json({ ok: true, data: rows.map((r) => ({ day: r._id, count: r.count })) });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not load posts-per-day stats.' });
  }
};

// GET /api/stats/posts-by-type
// AGGREGATION #2 (req 24): $group posts by their type, with each type's share of the total.
exports.postsByType = async (req, res) => {
  try {
    const rows = await Post.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    res.json({
      ok: true,
      data: rows.map((r) => ({
        type: r._id || 'unknown',
        count: r.count,
        percent: total ? Math.round((r.count / total) * 100) : 0,
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not load posts-by-type stats.' });
  }
};
