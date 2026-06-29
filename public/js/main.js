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

// Demo: load recipe inspiration into the sidebar if present (P1 builds /api/inspiration).
document.addEventListener('DOMContentLoaded', async () => {
  const box = document.getElementById('inspiration');
  if (!box) return;
  try {
    const data = await api('/api/inspiration');
    box.textContent = data && data.title ? data.title : 'No inspiration yet.';
  } catch {
    box.textContent = 'Inspiration coming soon.';
  }
});
