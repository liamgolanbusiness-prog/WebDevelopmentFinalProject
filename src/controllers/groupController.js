const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Group = require('../models/Group');
const User = require('../models/User');
const Post = require('../models/Post');

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function buildGroupFilter(q) {
  if (!q) return {};
  const rx = new RegExp(escapeRegex(q), 'i');
  return { $or: [{ name: rx }, { category: rx }] };
}

// GET /groups — list + search box
exports.list = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const groups = await Group.find(buildGroupFilter(q)).sort({ name: 1 }).limit(50).populate('creator', 'username displayName');
    res.render('groups/index', { title: 'Groups', groups, q });
  } catch (e) {
    next(e);
  }
};

// (Group search now lives in searchController — /api/groups/search — so it can also
//  serve the advanced multi-parameter search on /search. The list page still uses it.)

// GET /groups/:id — group detail
exports.show = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });
    }
    const group = await Group.findById(req.params.id)
      .populate('creator', 'username displayName avatarUrl')
      .populate('members', 'username displayName avatarUrl');
    if (!group) return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });

    const myId = String(req.session.user._id);
    const isManager = String(group.creator._id) === myId;
    const isMember = group.members.some((m) => String(m._id) === myId);
    const posts = await Post.find({ group: group._id }).sort({ createdAt: -1 }).limit(12).populate('author', 'username displayName');
    res.render('groups/show', { title: group.name, group, isManager, isMember, posts });
  } catch (e) {
    next(e);
  }
};

exports.showNew = (req, res) => {
  res.render('groups/new', { title: 'New group', error: null, values: {} });
};

// POST /groups — create (creator auto-joins as first member)
exports.create = async (req, res, next) => {
  const { name = '', description = '', category = '' } = req.body;
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('groups/new', { title: 'New group', error: errors.array().map((e) => e.msg).join(' '), values: { name, description, category } });
    }
    const group = await Group.create({
      name: name.trim(),
      description: description.trim(),
      category: category.trim() || 'General',
      creator: req.session.user._id,
      members: [req.session.user._id],
    });
    await User.updateOne({ _id: req.session.user._id }, { $addToSet: { groups: group._id } });
    res.redirect(`/groups/${group._id}`);
  } catch (e) {
    if (e && e.code === 11000) {
      return res.status(409).render('groups/new', { title: 'New group', error: 'A group with that name already exists.', values: { name, description, category } });
    }
    next(e);
  }
};

exports.showEdit = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });
    res.render('groups/edit', { title: 'Edit group', error: null, group, values: { name: group.name, description: group.description, category: group.category } });
  } catch (e) {
    next(e);
  }
};

// PUT /groups/:id — manager only (enforced by route middleware)
exports.update = async (req, res, next) => {
  const { name = '', description = '', category = '' } = req.body;
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('groups/edit', { title: 'Edit group', error: errors.array().map((e) => e.msg).join(' '), group, values: { name, description, category } });
    }
    group.name = name.trim();
    group.description = description.trim();
    group.category = category.trim() || 'General';
    await group.save();
    res.redirect(`/groups/${group._id}`);
  } catch (e) {
    if (e && e.code === 11000) {
      const group = await Group.findById(req.params.id);
      return res.status(409).render('groups/edit', { title: 'Edit group', error: 'A group with that name already exists.', group, values: { name, description, category } });
    }
    next(e);
  }
};

// POST /groups/:id/delete — manager only; keeps posts but un-groups them
exports.remove = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (group) {
      await User.updateMany({ groups: group._id }, { $pull: { groups: group._id } });
      await Post.updateMany({ group: group._id }, { $unset: { group: 1 } });
    }
    res.redirect('/groups');
  } catch (e) {
    next(e);
  }
};

// POST /groups/:id/join — keeps group.members and user.groups in sync (powers the feed)
exports.join = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });
    }
    const group = await Group.findById(req.params.id).select('_id');
    if (!group) return res.status(404).render('error', { title: 'Not found', message: 'Group not found.' });
    await Group.updateOne({ _id: group._id }, { $addToSet: { members: req.session.user._id } });
    await User.updateOne({ _id: req.session.user._id }, { $addToSet: { groups: group._id } });
    res.redirect(`/groups/${group._id}`);
  } catch (e) {
    next(e);
  }
};

// POST /groups/:id/leave
exports.leave = async (req, res, next) => {
  try {
    const gid = req.params.id;
    await Group.updateOne({ _id: gid }, { $pull: { members: req.session.user._id } });
    await User.updateOne({ _id: req.session.user._id }, { $pull: { groups: gid } });
    res.redirect(`/groups/${gid}`);
  } catch (e) {
    next(e);
  }
};

// GET /api/groups/:id/members/search — MANAGER-ONLY extended search (req 26).
// A regular member only sees the plain member list on the group page. The group's
// creator additionally gets to search inside their group across fields a normal
// member cannot query — username, display name and bio — and sees each member's
// contribution count (how many posts they published to this group).
exports.managerMemberSearch = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Group not found.' });
    }
    const group = await Group.findById(req.params.id).select('creator members');
    if (!group) return res.status(404).json({ ok: false, error: 'Group not found.' });

    // The extended capability is the manager's alone.
    if (String(group.creator) !== String(req.session.user._id)) {
      return res.status(403).json({ ok: false, error: 'Only the group manager can search members.' });
    }

    const q = String(req.query.q || '').trim();
    const filter = { _id: { $in: group.members } };
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ username: rx }, { displayName: rx }, { bio: rx }];
    }

    const members = await User.find(filter).select('username displayName avatarUrl bio').sort({ username: 1 });

    // Contribution count per member, inside this group only ($group aggregation).
    const counts = await Post.aggregate([
      { $match: { group: group._id, author: { $in: members.map((m) => m._id) } } },
      { $group: { _id: '$author', posts: { $sum: 1 } } },
    ]);
    const byAuthor = Object.fromEntries(counts.map((c) => [String(c._id), c.posts]));

    res.json({
      ok: true,
      data: members.map((m) => ({
        _id: m._id,
        username: m.username,
        displayName: m.displayName || m.username,
        bio: m.bio || '',
        avatarUrl: m.avatarUrl || '',
        postsInGroup: byAuthor[String(m._id)] || 0,
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Member search failed.' });
  }
};
