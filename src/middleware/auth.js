// Require a logged-in user for protected pages (req 25).
function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

// Require the current user to own a resource (req 25).
// Pass a function that resolves the owner's id from the request.
// Example: requireOwner(async req => (await Post.findById(req.params.id)).author)
function requireOwner(getOwnerId) {
  return async (req, res, next) => {
    try {
      const ownerId = await getOwnerId(req);
      if (!req.session.user || String(ownerId) !== String(req.session.user._id)) {
        return res.status(403).render('error', { title: 'Forbidden', message: 'You are not allowed to do that.' });
      }
      next();
    } catch (e) {
      next(e);
    }
  };
}

module.exports = { requireLogin, requireOwner };
