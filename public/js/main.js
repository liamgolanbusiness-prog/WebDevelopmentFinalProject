// Shared client helper. Every /api/* endpoint returns { ok, data } | { ok, error } (plan §6.1).
async function api(url, options = {}) {
  const opts = { headers: {}, ...options };
  if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({ ok: false, error: 'Bad server response' }));
  if (!json.ok) throw new Error(json.error || 'Request failed');
  return json.data;
}
window.api = api;
// (The sidebar's inspiration placeholder is gone — the Web Service now has its own
//  page at /inspiration, driven by public/js/inspiration.js.)
