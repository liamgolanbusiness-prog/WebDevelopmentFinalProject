// Advanced search (req 23 + 30): both forms submit via Ajax and render results client-side.
(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Only send filters the user actually filled in.
  function queryString(form) {
    const params = new URLSearchParams();
    new FormData(form).forEach((value, key) => {
      if (String(value).trim()) params.append(key, String(value).trim());
    });
    return params.toString();
  }

  function setCount(el, n, noun) {
    el.hidden = false;
    el.textContent = n ? `${n} ${noun}${n === 1 ? '' : 's'} found` : `No ${noun}s match those filters.`;
  }

  const postForm = document.getElementById('postSearchForm');
  const postResults = document.getElementById('postResults');
  const postCount = document.getElementById('postCount');
  if (postForm) {
    postForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const posts = await api('/api/posts/search?' + queryString(postForm));
        setCount(postCount, posts.length, 'recipe');
        postResults.innerHTML = posts.map((p) => `
          <a class="post-card" href="/posts/${p._id}">
            ${p.mediaUrl && p.type === 'image' ? `<img src="${p.mediaUrl}" alt="${escapeHtml(p.title)}" />` : ''}
            <div class="post-card-body">
              <h3>${escapeHtml(p.title)}</h3>
              <p class="muted">by ${escapeHtml(p.author)} · ${escapeHtml(p.type)}${p.prepTime ? ' · ' + p.prepTime + ' min' : ''}</p>
              ${p.tags && p.tags.length ? `<p class="tags">${p.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}</p>` : ''}
            </div>
          </a>`).join('');
      } catch (err) {
        alert(err.message);
      }
    });
  }

  const groupForm = document.getElementById('groupSearchForm');
  const groupResults = document.getElementById('groupSearchResults');
  const groupCount = document.getElementById('groupCount');
  if (groupForm) {
    groupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const groups = await api('/api/groups/search?' + queryString(groupForm));
        setCount(groupCount, groups.length, 'group');
        groupResults.innerHTML = groups.map((g) => `
          <a class="group-card" href="/groups/${g._id}">
            <span class="group-cat">${escapeHtml(g.category)}</span>
            <h3>${escapeHtml(g.name)}</h3>
            <p class="muted">${g.members} member${g.members === 1 ? '' : 's'}</p>
          </a>`).join('');
      } catch (err) {
        alert(err.message);
      }
    });
  }
})();

// --- Comment search (req 22: Search for the Comment model) ---
(function () {
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function qs(form) {
    const p = new URLSearchParams();
    new FormData(form).forEach((v, k) => { if (String(v).trim()) p.append(k, String(v).trim()); });
    return p.toString();
  }

  const cForm = document.getElementById('commentSearchForm');
  if (cForm) {
    const out = document.getElementById('commentSearchResults');
    const count = document.getElementById('commentCount');
    cForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const rows = await api('/api/comments/search?' + qs(cForm));
        count.hidden = false;
        count.textContent = rows.length ? `${rows.length} comment${rows.length === 1 ? '' : 's'} found` : 'No comments match those filters.';
        out.innerHTML = rows.map((c) => `<li class="comment">
          <span class="comment-author">${esc(c.author)}</span>
          <span class="comment-text">${esc(c.text)}</span>
          ${c.post ? `<a class="comment-link" href="/posts/${c.post._id}">on “${esc(c.post.title)}”</a>` : ''}
        </li>`).join('');
      } catch (err) { alert(err.message); }
    });
  }

  const lForm = document.getElementById('locationSearchForm');
  if (lForm) {
    const out = document.getElementById('locationSearchResults');
    const count = document.getElementById('locationCount');
    lForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const rows = await api('/api/locations/search?' + qs(lForm));
        count.hidden = false;
        count.textContent = rows.length ? `${rows.length} spot${rows.length === 1 ? '' : 's'} found` : 'No food spots match those filters.';
        out.innerHTML = rows.map((l) => `<li class="location-item">
          <div>
            <strong>${esc(l.name)}</strong> <span class="group-cat">${esc(l.category)}</span>
            <p class="muted">${esc(l.address)} · added by ${esc(l.addedBy)}</p>
          </div>
          <a class="comment-link" href="/map">on map →</a>
        </li>`).join('');
      } catch (err) { alert(err.message); }
    });
  }
})();
