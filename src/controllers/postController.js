const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const Post = require('../models/Post');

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
    res.redirect(`/posts/${post._id}`);
  } catch (e) {
    next(e);
  }
};

exports.show = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username displayName avatarUrl');
    if (!post) return res.status(404).render('error', { title: 'Not found', message: 'Post not found.' });
    const isOwner = String(post.author._id) === String(req.session.user._id);
    res.render('posts/show', { title: post.title, post, isOwner });
  } catch (e) {
    next(e);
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
