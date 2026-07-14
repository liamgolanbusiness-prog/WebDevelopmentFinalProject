// Groups live search (Ajax) — uses the global api() helper from main.js.
(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const search = document.getElementById('groupSearch');
  const results = document.getElementById('groupResults');
  if (!search || !results) return;

  let timer;
  search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const groups = await api('/api/groups/search?q=' + encodeURIComponent(search.value.trim()));
        const none = document.getElementById('noGroups');
        if (none) none.remove();
        results.innerHTML = groups.length
          ? groups.map((g) => `<a class="group-card" href="/groups/${g._id}">
              <span class="group-cat">${escapeHtml(g.category)}</span>
              <h3>${escapeHtml(g.name)}</h3>
              <p class="muted">${g.members} member${g.members === 1 ? '' : 's'}</p>
            </a>`).join('')
          : '<p class="muted">No groups found.</p>';
      } catch (e) {
        /* keep the current list on a failed search */
      }
    }, 250);
  });
})();
