const { validationResult } = require('express-validator');

// Place after express-validator chains. Returns 400 (JSON for /api, page otherwise).
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const message = errors.array().map(e => e.msg).join(', ');
  if (req.path.startsWith('/api') || (req.accepts('json') && !req.accepts('html'))) {
    return res.status(400).json({ ok: false, error: message });
  }
  return res.status(400).render('error', { title: 'Invalid input', message });
}

module.exports = { handleValidation };
