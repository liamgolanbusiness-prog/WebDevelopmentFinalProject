const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// GET / (logged in) — own posts + friends' posts + posts from joined groups, newest first (req 27).
exports.index = async (req, res, next) => {
  try {
    const me = await User.findById(req.session.user._id).select('friends groups');
    // "/" branches on the session itself rather than going through requireLogin, so
    // the stale-session check has to happen here too: the account can be gone if the
    // profile was deleted or the database was re-seeded while this cookie was alive.
    if (!me) return req.session.destroy(() => res.redirect('/login'));

    const authorIds = [me._id, ...me.friends];
    const groupIds = me.groups;

    const filter = groupIds.length
      ? { $or: [{ author: { $in: authorIds } }, { group: { $in: groupIds } }] }
      : { author: { $in: authorIds } };

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('author', 'username displayName avatarUrl');

    const postIds = posts.map((p) => p._id);
    const counts = await Comment.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: '$post', count: { $sum: 1 } } },
    ]);
    const commentsByPost = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

    const myId = String(req.session.user._id);
    const feedPosts = posts.map((post) => ({
      post,
      liked: post.likes.some((id) => String(id) === myId),
      likesCount: post.likes.length,
      commentsCount: commentsByPost[String(post._id)] || 0,
    }));

    res.render('feed', { title: 'ForkFeed', feedPosts });
  } catch (e) {
    next(e);
  }
};
