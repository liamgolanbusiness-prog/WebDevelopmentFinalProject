// An /api/* request always expects our JSON envelope ({ ok, data } | { ok, error }),
// never an HTML page — otherwise the client's api() helper can't read the error.
function wantsJson(req) {
  return req.originalUrl.startsWith('/api') || (req.accepts('json') && !req.accepts('html'));
}

// 404 handler
function notFound(req, res) {
  if (wantsJson(req)) return res.status(404).json({ ok: false, error: 'Not found.' });
  res.status(404).render('error', { title: 'Not Found', message: 'Page not found (404).' });
}

// Global error handler — catches thrown/async errors so the server never crashes (req 29).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  // A bad JSON body (SyntaxError from express.json) is a client error, not a 500.
  const status = err.status || (err instanceof SyntaxError && 'body' in err ? 400 : 500);
  const message = process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message;
  if (wantsJson(req)) return res.status(status).json({ ok: false, error: message });
  res.status(status).render('error', { title: 'Error', message });
}

module.exports = { notFound, errorHandler };
