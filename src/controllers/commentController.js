const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// POST /api/posts/:id/comments (req 30: Ajax comment create)
exports.create = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Post not found.' });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array().map((e) => e.msg).join(', ') });
    }

    const post = await Post.findById(req.params.id).select('_id');
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found.' });

    let comment = await Comment.create({ post: post._id, author: req.session.user._id, text: req.body.text.trim() });
    comment = await comment.populate('author', 'username displayName');
    res.status(201).json({ ok: true, data: comment });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not add comment.' });
  }
};

// DELETE /api/comments/:id — only the comment's author may delete it
exports.remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Comment not found.' });
    }
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ ok: false, error: 'Comment not found.' });
    if (String(comment.author) !== String(req.session.user._id)) {
      return res.status(403).json({ ok: false, error: 'You can only delete your own comments.' });
    }
    await comment.deleteOne();
    res.json({ ok: true, data: { deleted: true } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not delete comment.' });
  }
};

// PUT /api/comments/:id — only the comment's author may edit it (req 22: Update)
exports.update = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Comment not found.' });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array().map((e) => e.msg).join(', ') });
    }
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ ok: false, error: 'Comment not found.' });
    if (String(comment.author) !== String(req.session.user._id)) {
      return res.status(403).json({ ok: false, error: 'You can only edit your own comments.' });
    }
    comment.text = req.body.text.trim();
    await comment.save();
    res.json({ ok: true, data: { _id: comment._id, text: comment.text } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not update comment.' });
  }
};
