// People search (Ajax) + friend toggle (Ajax). Uses the global api() helper from main.js.
(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // --- live search on /users ---
  const search = document.getElementById('userSearch');
  const results = document.getElementById('userResults');
  if (search && results) {
    let timer;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          const users = await api('/api/users/search?q=' + encodeURIComponent(search.value.trim()));
          const noResults = document.getElementById('noResults');
          if (noResults) noResults.remove();
          results.innerHTML = users.length
            ? users.map((u) => {
                const name = escapeHtml(u.displayName || u.username);
                const initial = (u.displayName || u.username).charAt(0).toUpperCase();
                const bg = u.avatarUrl ? `style="background-image:url('${u.avatarUrl}')"` : '';
                return `<a class="user-card" href="/users/${u._id}">
                  <span class="avatar" ${bg}>${u.avatarUrl ? '' : initial}</span>
                  <span class="user-name">${name}</span>
                  <span class="muted">@${escapeHtml(u.username)}</span>
                </a>`;
              }).join('')
            : '<p class="muted">No people found.</p>';
        } catch (e) {
          /* keep the current list on a failed search */
        }
      }, 250);
    });
  }

  // --- friend / unfriend on a profile ---
  const friendBtn = document.getElementById('friendBtn');
  if (friendBtn) {
    friendBtn.addEventListener('click', async () => {
      const id = friendBtn.dataset.id;
      const isFriend = friendBtn.dataset.friend === 'true';
      friendBtn.disabled = true;
      try {
        const data = await api('/api/friends/' + id, { method: isFriend ? 'DELETE' : 'POST' });
        friendBtn.dataset.friend = String(data.friend);
        friendBtn.textContent = data.friend ? 'Remove friend' : 'Add friend';
      } catch (e) {
        alert(e.message);
      }
      friendBtn.disabled = false;
    });
  }
})();
