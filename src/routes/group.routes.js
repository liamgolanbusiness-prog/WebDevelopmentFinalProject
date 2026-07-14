const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const ctrl = require('../controllers/groupController');
const Group = require('../models/Group');
const { requireLogin, requireOwner } = require('../middleware/auth');

// Manager = the group's creator (req 26). Reuses the shared requireOwner helper.
const requireManager = requireOwner(async (req) => {
  const group = await Group.findById(req.params.id);
  return group && group.creator;
});

const groupValidators = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Group name must be 2–60 characters.'),
  body('category').optional({ checkFalsy: true }).trim().isLength({ max: 40 }).withMessage('Category is too long.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 500 }).withMessage('Description is too long.'),
];

router.get('/', requireLogin, ctrl.list);
router.get('/new', requireLogin, ctrl.showNew);
router.post('/', requireLogin, groupValidators, ctrl.create);
router.get('/:id', requireLogin, ctrl.show);
router.get('/:id/edit', requireLogin, requireManager, ctrl.showEdit);
router.put('/:id', requireLogin, requireManager, groupValidators, ctrl.update);
router.post('/:id/delete', requireLogin, requireManager, ctrl.remove);
router.post('/:id/join', requireLogin, ctrl.join);
router.post('/:id/leave', requireLogin, ctrl.leave);

module.exports = router;
