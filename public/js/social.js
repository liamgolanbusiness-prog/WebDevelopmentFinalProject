// Likes (feed + post page) and comments (post page) — all via Ajax (req 30).
(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // --- like / unlike (delegated: works for one or many .like-btn on the page) ---
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.like-btn');
    if (!btn) return;
    btn.disabled = true;
    try {
      const data = await api(`/api/posts/${btn.dataset.id}/like`, { method: 'POST' });
      btn.dataset.liked = String(data.liked);
      btn.setAttribute('aria-pressed', String(data.liked));
      btn.querySelector('.like-icon').textContent = data.liked ? '❤️' : '🤍';
      btn.querySelector('.like-count').textContent = data.likesCount;
    } catch (err) {
      alert(err.message);
    }
    btn.disabled = false;
  });

  // --- add a comment ---
  const form = document.getElementById('commentForm');
  const list = document.getElementById('commentList');
  const noComments = document.getElementById('noComments');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const textarea = form.querySelector('textarea[name="text"]');
      const text = textarea.value.trim();
      if (!text) return;
      try {
        const comment = await api(`/api/posts/${form.dataset.postId}/comments`, { method: 'POST', body: { text } });
        if (noComments) noComments.hidden = true;
        const li = document.createElement('li');
        li.className = 'comment';
        li.dataset.id = comment._id;
        li.innerHTML = `
          <span class="comment-author">${escapeHtml(comment.author.displayName || comment.author.username)}</span>
          <span class="comment-text">${escapeHtml(comment.text)}</span>
          <button class="comment-delete" data-id="${comment._id}" title="Delete comment">✕</button>
        `;
        list.appendChild(li);
        textarea.value = '';
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // --- delete a comment (delegated; only rendered for the comment's own author) ---
  if (list) {
    list.addEventListener('click', async (e) => {
      const btn = e.target.closest('.comment-delete');
      if (!btn) return;
      try {
        await api(`/api/comments/${btn.dataset.id}`, { method: 'DELETE' });
        btn.closest('.comment').remove();
        if (list.children.length === 0 && noComments) noComments.hidden = false;
      } catch (err) {
        alert(err.message);
      }
    });
  }
})();
