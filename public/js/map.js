// Food-spot map: plots markers from the DB and lets any logged-in user add,
// edit and remove pins (req 33.iii + req 22 Update on the Location model).
//
// Editing happens inline in the list — the row turns into a small form — so the
// three fields are visible at once and nothing reloads the page.
(function () {
  const form = document.getElementById('locationForm');
  const list = document.getElementById('locationList');
  const errorBox = document.getElementById('locationError');
  if (!form || !list) return;

  let map = null;
  let locations = [];   // last payload from /api/locations
  let editingId = null; // which row is currently in edit mode
  const markers = {};   // locationId -> google.maps.Marker

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showError(message) {
    errorBox.hidden = false;
    errorBox.textContent = message;
  }

  const PENCIL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M14.5 5.5l4 4"/></svg>';
  const TRASH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 7h14"/><path d="M10 7V5h4v2"/><path d="M7 7l1 12h8l1-12"/></svg>';

  function displayRow(loc, mine) {
    return `
      <li class="location-item" data-id="${loc._id}">
        <div class="location-info">
          <strong>${escapeHtml(loc.name)}</strong>
          <span class="group-cat">${escapeHtml(loc.category)}</span>
          <p class="muted">${escapeHtml(loc.address)}</p>
        </div>
        ${mine ? `
        <div class="location-actions">
          <button type="button" class="icon-btn location-edit" data-id="${loc._id}" title="Edit this spot" aria-label="Edit ${escapeHtml(loc.name)}">${PENCIL_ICON}</button>
          <button type="button" class="icon-btn icon-btn-danger location-delete" data-id="${loc._id}" title="Remove this spot" aria-label="Remove ${escapeHtml(loc.name)}">${TRASH_ICON}</button>
        </div>` : ''}
      </li>`;
  }

  function editRow(loc) {
    return `
      <li class="location-item location-item-editing" data-id="${loc._id}">
        <form class="location-edit-form" data-id="${loc._id}">
          <label>Name <input name="name" value="${escapeHtml(loc.name)}" required /></label>
          <label>Address <input name="address" value="${escapeHtml(loc.address)}" required /></label>
          <label>Category <input name="category" value="${escapeHtml(loc.category)}" /></label>
          <div class="location-edit-actions">
            <button class="btn btn-sm" type="submit">Save</button>
            <button class="btn btn-sm btn-ghost" type="button" data-cancel>Cancel</button>
          </div>
        </form>
      </li>`;
  }

  function render() {
    if (!locations.length) {
      list.innerHTML = '<p class="muted">No food spots yet — add the first one below.</p>';
      return;
    }
    const myId = form.dataset.myId;
    list.innerHTML = locations.map((loc) => {
      const mine = loc.addedBy && loc.addedBy._id === myId;
      return mine && loc._id === editingId ? editRow(loc) : displayRow(loc, mine);
    }).join('');

    const firstInput = list.querySelector('.location-edit-form input');
    if (firstInput) firstInput.focus();
  }

  function plotMarkers() {
    if (!map) return;
    Object.values(markers).forEach((m) => m.setMap(null));
    locations.forEach((loc) => {
      const marker = new google.maps.Marker({
        position: { lat: loc.lat, lng: loc.lng },
        map,
        title: loc.name,
      });
      const info = new google.maps.InfoWindow({ content: `<strong>${escapeHtml(loc.name)}</strong><br>${escapeHtml(loc.address)}` });
      marker.addListener('click', () => info.open(map, marker));
      markers[loc._id] = marker;
    });
  }

  async function loadLocations() {
    try {
      locations = await api('/api/locations');
      render();
      plotMarkers();
    } catch (e) {
      showError('Could not load food spots.');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await api('/api/locations', { method: 'POST', body: data });
      form.reset();
      loadLocations();
    } catch (err) {
      showError(err.message);
    }
  });

  // One delegated listener for every button in the list.
  list.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('.location-edit');
    if (editBtn) {
      errorBox.hidden = true;
      editingId = editBtn.dataset.id;
      render();
      return;
    }

    if (e.target.closest('[data-cancel]')) {
      editingId = null;
      render();
      return;
    }

    const deleteBtn = e.target.closest('.location-delete');
    if (deleteBtn) {
      const loc = locations.find((l) => l._id === deleteBtn.dataset.id);
      if (!window.confirm(`Remove "${loc ? loc.name : 'this spot'}" from the map?`)) return;
      errorBox.hidden = true;
      try {
        await api('/api/locations/' + deleteBtn.dataset.id, { method: 'DELETE' });
        if (editingId === deleteBtn.dataset.id) editingId = null;
        loadLocations();
      } catch (err) {
        showError(err.message);
      }
    }
  });

  // Saving an inline edit — update in place, no page reload.
  list.addEventListener('submit', async (e) => {
    const editForm = e.target.closest('.location-edit-form');
    if (!editForm) return;
    e.preventDefault();
    errorBox.hidden = true;

    const data = Object.fromEntries(new FormData(editForm).entries());
    const saveBtn = editForm.querySelector('button[type="submit"]');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';

    try {
      await api('/api/locations/' + editForm.dataset.id, {
        method: 'PUT',
        body: {
          name: String(data.name || '').trim(),
          address: String(data.address || '').trim(),
          category: String(data.category || '').trim(),
        },
      });
      editingId = null;
      loadLocations(); // refreshes the list and the markers together
    } catch (err) {
      showError(err.message);
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  });

  // Escape backs out of an edit without saving.
  list.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editingId) {
      editingId = null;
      render();
    }
  });

  // Called by the Google Maps script callback once it has loaded (only when a key is configured).
  window.initMap = function () {
    map = new google.maps.Map(document.getElementById('map'), {
      center: { lat: 32.0853, lng: 34.7818 }, // Tel Aviv, a reasonable default center
      zoom: 12,
    });
    map.addListener('click', (e) => {
      form.lat.value = e.latLng.lat().toFixed(6);
      form.lng.value = e.latLng.lng().toFixed(6);
    });
    loadLocations();
  };

  // No Maps key configured -> initMap never fires, so load the list view directly.
  // Deferred to DOMContentLoaded because main.js (which defines window.api) loads after this script.
  if (!window.MAPS_KEY) {
    document.addEventListener('DOMContentLoaded', loadLocations);
  }
})();
