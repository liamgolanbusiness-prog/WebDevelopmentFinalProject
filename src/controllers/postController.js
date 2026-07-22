const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const facebook = require('../services/facebook');

// "chocolate, cake, dessert" -> ["chocolate", "cake", "dessert"]
function splitList(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function removeMediaFile(mediaUrl) {
  if (!mediaUrl) return;
  const filePath = path.join(__dirname, '..', '..', 'public', mediaUrl);
  fs.unlink(filePath, () => {}); // best-effort; a missing file is not an error here
}

function formValues(body) {
  return {
    title: body.title || '',
    body: body.body || '',
    prepTime: body.prepTime || '',
    ingredients: body.ingredients || '',
    tags: body.tags || '',
  };
}

exports.mine = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.session.user._id }).sort({ createdAt: -1 });
    res.render('posts/mine', { title: 'My posts', posts });
  } catch (e) {
    next(e);
  }
};

exports.showNew = (req, res) => {
  res.render('posts/new', { title: 'New post', error: null, values: {} });
};

exports.create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (req.uploadError || !errors.isEmpty()) {
      if (req.file) removeMediaFile(`/uploads/${req.file.filename}`);
      const message = req.uploadError || errors.array().map((e) => e.msg).join(', ');
      return res.status(400).render('posts/new', { title: 'New post', error: message, values: formValues(req.body) });
    }

    let type = 'text';
    let mediaUrl = '';
    if (req.file) {
      mediaUrl = `/uploads/${req.file.filename}`;
      type = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    }

    const post = await Post.create({
      author: req.session.user._id,
      type,
      title: req.body.title.trim(),
      body: req.body.body || '',
      ingredients: splitList(req.body.ingredients),
      tags: splitList(req.body.tags),
      mediaUrl,
      prepTime: Number(req.body.prepTime) || 0,
    });
    // BROADCAST to our Facebook Page (req 33.iv). Fire-and-forget: a Facebook
    // outage must never stop a recipe from being saved here (req 29).
    facebook.publishRecipeInBackground(post, req.session.user.displayName || req.session.user.username);

    res.redirect(`/posts/${post._id}`);
  } catch (e) {
    next(e);
  }
};

exports.show = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username displayName avatarUrl');
    if (!post) return res.status(404).render('error', { title: 'Not found', message: 'Post not found.' });
    const myId = String(req.session.user._id);
    const isOwner = String(post.author._id) === myId;
    const comments = await Comment.find({ post: post._id }).sort({ createdAt: 1 }).populate('author', 'username displayName');
    res.render('posts/show', {
      title: post.title,
      post,
      isOwner,
      comments,
      myId,
      liked: post.likes.some((id) => String(id) === myId),
      likesCount: post.likes.length,
    });
  } catch (e) {
    next(e);
  }
};

// POST /api/posts/:id/like — toggle like/unlike (req 30: Ajax)
exports.toggleLike = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Post not found.' });
    }
    const post = await Post.findById(req.params.id).select('likes');
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found.' });

    const myId = String(req.session.user._id);
    const idx = post.likes.findIndex((id) => String(id) === myId);
    if (idx === -1) post.likes.push(req.session.user._id);
    else post.likes.splice(idx, 1);
    await post.save();

    res.json({ ok: true, data: { liked: idx === -1, likesCount: post.likes.length } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not update like.' });
  }
};

exports.showEdit = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('error', { title: 'Not found', message: 'Post not found.' });
    res.render('posts/edit', {
      title: 'Edit post',
      error: null,
      post,
      values: {
        title: post.title,
        body: post.body,
        prepTime: post.prepTime,
        ingredients: post.ingredients.join(', '),
        tags: post.tags.join(', '),
      },
    });
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('error', { title: 'Not found', message: 'Post not found.' });

    const errors = validationResult(req);
    if (req.uploadError || !errors.isEmpty()) {
      if (req.file) removeMediaFile(`/uploads/${req.file.filename}`);
      const message = req.uploadError || errors.array().map((e) => e.msg).join(', ');
      return res.status(400).render('posts/edit', { title: 'Edit post', error: message, post, values: formValues(req.body) });
    }

    post.title = req.body.title.trim();
    post.body = req.body.body || '';
    post.ingredients = splitList(req.body.ingredients);
    post.tags = splitList(req.body.tags);
    post.prepTime = Number(req.body.prepTime) || 0;

    if (req.file) {
      removeMediaFile(post.mediaUrl); // drop the old file, replace with the new one
      post.mediaUrl = `/uploads/${req.file.filename}`;
      post.type = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    }

    await post.save();
    res.redirect(`/posts/${post._id}`);
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (post) removeMediaFile(post.mediaUrl);
    res.redirect('/posts/mine');
  } catch (e) {
    next(e);
  }
};
