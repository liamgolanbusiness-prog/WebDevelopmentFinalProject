const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Post = require('../models/Post');

// Escape user input before putting it in a RegExp (avoid regex injection).
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildUserFilter(q) {
  if (!q) return {};
  const rx = new RegExp(escapeRegex(q), 'i');
  return { $or: [{ username: rx }, { displayName: rx }] };
}

// GET /users — people list with a search box
exports.list = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const users = await User.find(buildUserFilter(q))
      .select('username displayName avatarUrl')
      .sort({ username: 1 })
      .limit(50);
    res.render('users/index', { title: 'People', users, q });
  } catch (e) {
    next(e);
  }
};

// GET /api/users/search?q=... — Ajax live search
exports.searchApi = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const users = await User.find(buildUserFilter(q))
      .select('username displayName avatarUrl')
      .sort({ username: 1 })
      .limit(20);
    res.json({ ok: true, data: users });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Search failed.' });
  }
};

// GET /users/:id — a user's profile
exports.show = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', { title: 'Not found', message: 'User not found.' });
    }
    const user = await User.findById(req.params.id)
      .select('-passwordHash')
      .populate('friends', 'username displayName avatarUrl');
    if (!user) return res.status(404).render('error', { title: 'Not found', message: 'User not found.' });

    const meId = req.session.user._id;
    const isMe = String(user._id) === String(meId);
    const isFriend = user.friends.some((f) => String(f._id) === String(meId));
    const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 }).limit(12);
    res.render('users/show', { title: user.displayName || user.username, user, isMe, isFriend, posts });
  } catch (e) {
    next(e);
  }
};

// GET /profile/edit — edit my own profile
exports.showEditProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.user._id).select('-passwordHash');
    if (!user) return res.redirect('/login');
    res.render('profile/edit', { title: 'Edit profile', user, error: null });
  } catch (e) {
    next(e);
  }
};

// PUT /profile — save my profile
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.user._id);
    if (!user) return res.redirect('/login');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      user.displayName = req.body.displayName;
      user.bio = req.body.bio;
      return res.status(400).render('profile/edit', {
        title: 'Edit profile', user, error: errors.array().map((e) => e.msg).join(' '),
      });
    }

    user.displayName = (req.body.displayName || '').trim() || user.username;
    user.bio = (req.body.bio || '').trim();

    // Avatar arrives as a data URL from the <canvas> editor. Accept only images, cap the size.
    const avatar = req.body.avatarUrl || '';
    if (avatar.startsWith('data:image/') && avatar.length < 700 * 1024) {
      user.avatarUrl = avatar;
    }

    await user.save();
    req.session.user.displayName = user.displayName; // keep the nav greeting fresh
    res.redirect(`/users/${user._id}`);
  } catch (e) {
    next(e);
  }
};

// POST /profile/delete — delete my account (cascade my posts + friend links)
exports.deleteAccount = async (req, res, next) => {
  try {
    const id = req.session.user._id;
    await Post.deleteMany({ author: id });
    await User.updateMany({ friends: id }, { $pull: { friends: id } });
    await User.findByIdAndDelete(id);
    req.session.destroy(() => res.redirect('/register'));
  } catch (e) {
    next(e);
  }
};

// POST /api/friends/:id — add a (mutual) friend
exports.addFriend = async (req, res) => {
  try {
    const meId = req.session.user._id;
    const otherId = req.params.id;
    if (!mongoose.isValidObjectId(otherId)) return res.status(404).json({ ok: false, error: 'User not found.' });
    if (String(meId) === String(otherId)) return res.status(400).json({ ok: false, error: "You can't add yourself." });
    const other = await User.findById(otherId).select('_id');
    if (!other) return res.status(404).json({ ok: false, error: 'User not found.' });
    await User.updateOne({ _id: meId }, { $addToSet: { friends: otherId } });
    await User.updateOne({ _id: otherId }, { $addToSet: { friends: meId } });
    res.json({ ok: true, data: { friend: true } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not add friend.' });
  }
};

// DELETE /api/friends/:id — remove a (mutual) friend
exports.removeFriend = async (req, res) => {
  try {
    const meId = req.session.user._id;
    const otherId = req.params.id;
    if (!mongoose.isValidObjectId(otherId)) return res.status(404).json({ ok: false, error: 'User not found.' });
    await User.updateOne({ _id: meId }, { $pull: { friends: otherId } });
    await User.updateOne({ _id: otherId }, { $pull: { friends: meId } });
    res.json({ ok: true, data: { friend: false } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not remove friend.' });
  }
};
