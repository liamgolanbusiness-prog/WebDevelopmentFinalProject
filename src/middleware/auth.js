const mongoose = require('mongoose');
const User = require('../models/User');

// Require a logged-in user for protected pages (req 25).
//
// A signed cookie only proves the session was issued once — it does not prove the
// account still exists. It can be gone because the user deleted their profile, or
// because the database was re-seeded (`npm run seed` clears every collection).
// Controllers then dereference a null user and blow up, so drop the stale session
// here instead and send the visitor back to the login page.
async function requireLogin(req, res, next) {
  if (!req.session || !req.session.user) return res.redirect('/login');

  const id = req.session.user._id;
  if (!mongoose.isValidObjectId(id)) {
    return req.session.destroy(() => res.redirect('/login'));
  }

  try {
    const stillExists = await User.exists({ _id: id });
    if (!stillExists) {
      return req.session.destroy(() => res.redirect('/login'));
    }
    return next();
  } catch (e) {
    return next(e);
  }
}

// Require the current user to own a resource (req 25).
// Pass a function that resolves the owner's id from the request.
// Example: requireOwner(async req => (await Post.findById(req.params.id)).author)
function requireOwner(getOwnerId) {
  return async (req, res, next) => {
    try {
      const ownerId = await getOwnerId(req);
      if (!req.session || !req.session.user || String(ownerId) !== String(req.session.user._id)) {
        return res.status(403).render('error', { title: 'Forbidden', message: 'You are not allowed to do that.' });
      }
      next();
    } catch (e) {
      next(e);
    }
  };
}

module.exports = { requireLogin, requireOwner };
