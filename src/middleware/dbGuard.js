const mongoose = require('mongoose');
const { safeRender } = require('./error');

// If MongoDB isn't connected, answer straight away with a clear message instead of
// letting every query hang until it times out (req 29: no crashes, no confusing stalls).
// Static assets are served before this runs, so the site still renders its CSS/JS.
module.exports = function dbGuard(req, res, next) {
  if (mongoose.connection.readyState === 1) return next(); // 1 = connected

  // The public landing page needs no database, so keep it reachable.
  if (req.method === 'GET' && req.path === '/' && !(req.session && req.session.user)) return next();

  const message = 'The database is unavailable right now. Please try again in a moment.';
  if (req.originalUrl.startsWith('/api')) {
    return res.status(503).json({ ok: false, error: message });
  }
  return safeRender(res, 503, 'Database unavailable', message);
};
