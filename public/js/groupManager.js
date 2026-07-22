// Manager-only member search inside a group (req 26 + 30).
// Regular members never see this widget, and the server enforces it with a 403.
(function () {
  const tools = document.querySelector('.manager-tools');
  if (!tools) return;
  const input = document.getElementById('memberSearch');
  const list = document.getElementById('memberSearchResults');
  const status = document.getElementById('memberSearchStatus');
  const groupId = tools.dataset.groupId;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function run() {
    try {
      const members = await api(`/api/groups/${groupId}/members/search?q=` + encodeURIComponent(input.value.trim()));
      status.hidden = false;
      status.textContent = members.length
        ? `${members.length} member${members.length === 1 ? '' : 's'}`
        : 'No members match that search.';
      list.innerHTML = members.map((m) => `
        <li class="member-row">
          <a class="comment-link" href="/users/${m._id}"><strong>${escapeHtml(m.displayName)}</strong></a>
          <span class="muted">@${escapeHtml(m.username)}</span>
          ${m.bio ? `<span class="muted"> — ${escapeHtml(m.bio)}</span>` : ''}
          <span class="tag">${m.postsInGroup} post${m.postsInGroup === 1 ? '' : 's'} here</span>
        </li>`).join('');
    } catch (e) {
      status.hidden = false;
      status.textContent = e.message;
    }
  }

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); });
  document.addEventListener('DOMContentLoaded', run); // show the full roster up front
})();
