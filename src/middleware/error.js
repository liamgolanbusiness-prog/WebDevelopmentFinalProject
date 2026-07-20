// An /api/* request always expects our JSON envelope ({ ok, data } | { ok, error }),
// never an HTML page — otherwise the client's api() helper can't read the error.
function wantsJson(req) {
  return req.originalUrl.startsWith('/api') || (req.accepts('json') && !req.accepts('html'));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Renders the error view, but never lets a failed render fall through to Express's
// default handler — that prints a stack trace with absolute server paths.
function safeRender(res, status, title, message) {
  res.status(status).render('error', { title, message }, (err, html) => {
    if (err) {
      console.error('⚠️  Could not render the error page:', err.message.split('\n')[0]);
      return res.type('html').send(
        `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title>`
        + `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p><p><a href="/">Back home</a></p>`
      );
    }
    res.send(html);
  });
}

// 404 handler
function notFound(req, res) {
  if (wantsJson(req)) return res.status(404).json({ ok: false, error: 'Not found.' });
  safeRender(res, 404, 'Not Found', 'Page not found (404).');
}

// Global error handler — catches thrown/async errors so the server never crashes (req 29).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  // A bad JSON body (SyntaxError from express.json) is a client error, not a 500.
  const status = err.status || (err instanceof SyntaxError && 'body' in err ? 400 : 500);
  const message = process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message;
  if (wantsJson(req)) return res.status(status).json({ ok: false, error: message });
  safeRender(res, status, 'Error', message);
}

module.exports = { notFound, errorHandler, safeRender };
