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

// --- edit a comment inline (req 22: Update for the Comment model) ---
(function () {
  const list = document.getElementById('commentList');
  if (!list) return;

  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('.comment-edit');
    if (!btn) return;
    const li = btn.closest('.comment');
    const span = li.querySelector('.comment-text');
    if (li.querySelector('input.comment-edit-input')) return; // already editing

    const original = span.textContent;
    const input = document.createElement('input');
    input.className = 'comment-edit-input';
    input.value = original;
    span.replaceWith(input);
    input.focus();

    const finish = async (save) => {
      const text = input.value.trim();
      if (!save || !text || text === original) {
        const restored = document.createElement('span');
        restored.className = 'comment-text';
        restored.textContent = original;
        input.replaceWith(restored);
        return;
      }
      try {
        const updated = await api('/api/comments/' + btn.dataset.id, { method: 'PUT', body: { text } });
        const restored = document.createElement('span');
        restored.className = 'comment-text';
        restored.textContent = updated.text;
        input.replaceWith(restored);
      } catch (err) {
        alert(err.message);
        const restored = document.createElement('span');
        restored.className = 'comment-text';
        restored.textContent = original;
        input.replaceWith(restored);
      }
    };

    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
      if (ev.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  });
})();
