const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const postCtrl = require('../controllers/postController');
const commentCtrl = require('../controllers/commentController');
const { requireLogin } = require('../middleware/auth');

// Mounted at /api — P2's post-social Ajax endpoints (JSON shape: { ok, data } | { ok, error }).
router.post('/posts/:id/like', requireLogin, postCtrl.toggleLike);
router.post(
  '/posts/:id/comments',
  requireLogin,
  body('text').trim().notEmpty().withMessage('Comment cannot be empty.'),
  commentCtrl.create
);
router.put(
  '/comments/:id',
  requireLogin,
  body('text').trim().notEmpty().withMessage('Comment cannot be empty.'),
  commentCtrl.update
);
router.delete('/comments/:id', requireLogin, commentCtrl.remove);

module.exports = router;
