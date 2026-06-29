// 404 handler
function notFound(req, res) {
  res.status(404).render('error', { title: 'Not Found', message: 'Page not found (404).' });
}

// Global error handler — catches thrown/async errors so the server never crashes (req 29).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message;
  if (req.accepts('json') && !req.accepts('html')) {
    return res.status(status).json({ ok: false, error: message });
  }
  res.status(status).render('error', { title: 'Error', message });
}

module.exports = { notFound, errorHandler };
