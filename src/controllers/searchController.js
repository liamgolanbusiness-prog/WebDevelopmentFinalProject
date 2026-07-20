const Post = require('../models/Post');
const Group = require('../models/Group');
const Comment = require('../models/Comment');
const Location = require('../models/Location');
const User = require('../models/User');

// Escape user input before putting it in a RegExp (avoid regex injection).
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function rx(value) {
  return new RegExp(escapeRegex(String(value).trim()), 'i');
}
function isNum(v) {
  return v !== '' && v !== undefined && Number.isFinite(Number(v));
}
function isDate(v) {
  return !!v && !Number.isNaN(Date.parse(v));
}

// GET /search — the advanced search page (req 23: searches are driven from the UI)
exports.page = (req, res) => {
  res.render('search', { title: 'Advanced search' });
};

// GET /api/posts/search — ADVANCED RECIPE SEARCH (req 23)
// Params: q, tag, ingredient, maxPrepTime, type, from, to  (any combination)
exports.posts = async (req, res) => {
  try {
    const { q = '', tag = '', ingredient = '', maxPrepTime = '', type = '', from = '', to = '' } = req.query;
    const filter = {};

    if (String(q).trim()) filter.$or = [{ title: rx(q) }, { body: rx(q) }];
    if (String(tag).trim()) filter.tags = rx(tag);
    if (String(ingredient).trim()) filter.ingredients = rx(ingredient);
    if (isNum(maxPrepTime) && Number(maxPrepTime) > 0) filter.prepTime = { $gt: 0, $lte: Number(maxPrepTime) };
    if (['text', 'image', 'video'].includes(type)) filter.type = type;

    const createdAt = {};
    if (isDate(from)) createdAt.$gte = new Date(from);
    if (isDate(to)) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999); // make "to" inclusive of the whole day
      createdAt.$lte = end;
    }
    if (Object.keys(createdAt).length) filter.createdAt = createdAt;

    const posts = await Post.find(filter).sort({ createdAt: -1 }).limit(30).populate('author', 'username displayName');
    res.json({
      ok: true,
      data: posts.map((p) => ({
        _id: p._id,
        title: p.title,
        type: p.type,
        mediaUrl: p.mediaUrl,
        prepTime: p.prepTime,
        tags: p.tags,
        author: p.author ? p.author.displayName || p.author.username : 'unknown',
        createdAt: p.createdAt,
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Recipe search failed.' });
  }
};

// GET /api/groups/search — ADVANCED GROUP SEARCH (req 23)
// Params: q, category, minMembers, createdAfter. Also powers the simple search box on /groups (q only).
exports.groups = async (req, res) => {
  try {
    const { q = '', category = '', minMembers = '', createdAfter = '' } = req.query;
    const and = [];

    if (String(q).trim()) and.push({ $or: [{ name: rx(q) }, { description: rx(q) }, { category: rx(q) }] });
    if (String(category).trim()) and.push({ category: rx(category) });
    // members is an array -> compare its size with $expr
    if (isNum(minMembers) && Number(minMembers) > 0) {
      and.push({ $expr: { $gte: [{ $size: '$members' }, Number(minMembers)] } });
    }
    if (isDate(createdAfter)) and.push({ createdAt: { $gte: new Date(createdAfter) } });

    const filter = and.length ? { $and: and } : {};
    const groups = await Group.find(filter).sort({ name: 1 }).limit(30);
    res.json({
      ok: true,
      data: groups.map((g) => ({
        _id: g._id,
        name: g.name,
        category: g.category,
        members: g.members.length,
        createdAt: g.createdAt,
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Group search failed.' });
  }
};

// GET /api/comments/search — SEARCH for the Comment model (req 22)
// Params: q (text), author (username), from, to
exports.comments = async (req, res) => {
  try {
    const { q = '', author = '', from = '', to = '' } = req.query;
    const filter = {};

    if (String(q).trim()) filter.text = rx(q);

    if (String(author).trim()) {
      const users = await User.find({ username: rx(author) }).select('_id');
      filter.author = { $in: users.map((u) => u._id) };
    }

    const createdAt = {};
    if (isDate(from)) createdAt.$gte = new Date(from);
    if (isDate(to)) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      createdAt.$lte = end;
    }
    if (Object.keys(createdAt).length) filter.createdAt = createdAt;

    const comments = await Comment.find(filter)
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('author', 'username displayName')
      .populate('post', 'title');
    res.json({
      ok: true,
      data: comments.map((c) => ({
        _id: c._id,
        text: c.text,
        author: c.author ? c.author.displayName || c.author.username : 'unknown',
        post: c.post ? { _id: c.post._id, title: c.post.title } : null,
        createdAt: c.createdAt,
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Comment search failed.' });
  }
};

// GET /api/locations/search — SEARCH for the Location model (req 22)
// Params: q (name/address), category, addedBy (username)
exports.locations = async (req, res) => {
  try {
    const { q = '', category = '', addedBy = '' } = req.query;
    const and = [];

    if (String(q).trim()) and.push({ $or: [{ name: rx(q) }, { address: rx(q) }] });
    if (String(category).trim()) and.push({ category: rx(category) });
    if (String(addedBy).trim()) {
      const users = await User.find({ username: rx(addedBy) }).select('_id');
      and.push({ addedBy: { $in: users.map((u) => u._id) } });
    }

    const locations = await Location.find(and.length ? { $and: and } : {})
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('addedBy', 'username displayName');
    res.json({
      ok: true,
      data: locations.map((l) => ({
        _id: l._id,
        name: l.name,
        address: l.address,
        category: l.category,
        lat: l.lat,
        lng: l.lng,
        addedBy: l.addedBy ? l.addedBy.displayName || l.addedBy.username : 'unknown',
      })),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Location search failed.' });
  }
};
