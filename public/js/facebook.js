// Reads our Facebook Page posts back through the server (req 33.iv + 30).
(function () {
  const list = document.getElementById('fbPosts');
  const status = document.getElementById('fbStatus');
  if (!list) return;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const data = await api('/api/fb/recent');
      if (!data.posts.length) {
        status.textContent = 'Nothing shared yet — publish a recipe and it will appear here.';
        return;
      }
      status.textContent = `${data.posts.length} post${data.posts.length === 1 ? '' : 's'} read back from the Page`;
      list.innerHTML = data.posts.map((p) => `
        <li class="fb-post">
          <p class="post-body">${escapeHtml(p.message)}</p>
          <p class="muted">
            ${new Date(p.createdTime).toLocaleString()}
            ${p.permalink ? ` · <a class="comment-link" href="${escapeHtml(p.permalink)}" target="_blank" rel="noopener noreferrer">view on Facebook ↗</a>` : ''}
          </p>
        </li>`).join('');
    } catch (e) {
      status.textContent = e.message;
    }
  });
})();
