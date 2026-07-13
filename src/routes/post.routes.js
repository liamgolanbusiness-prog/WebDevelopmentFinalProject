const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const ctrl = require('../controllers/postController');
const Post = require('../models/Post');
const { requireLogin, requireOwner } = require('../middleware/auth');
const upload = require('../middleware/upload');

const postOwner = requireOwner(async (req) => {
  const post = await Post.findById(req.params.id);
  return post && post.author;
});

// multer runs before validation so req.body/req.file are populated; a rejected
// file (bad type / too large) is stashed on req.uploadError instead of crashing (req 29).
function uploadMedia(req, res, next) {
  upload.single('media')(req, res, (err) => {
    if (err) req.uploadError = err.message;
    next();
  });
}

const postValidators = [
  body('title').trim().notEmpty().withMessage('Title is required.'),
  body('prepTime').optional({ checkFalsy: true }).isInt({ min: 0 }).withMessage('Prep time must be a positive number.'),
];

router.get('/mine', requireLogin, ctrl.mine);
router.get('/new', requireLogin, ctrl.showNew);
router.post('/', requireLogin, uploadMedia, postValidators, ctrl.create);
router.get('/:id', requireLogin, ctrl.show);
router.get('/:id/edit', requireLogin, postOwner, ctrl.showEdit);
router.put('/:id', requireLogin, postOwner, uploadMedia, postValidators, ctrl.update);
router.post('/:id/delete', requireLogin, postOwner, ctrl.remove);

module.exports = router;
