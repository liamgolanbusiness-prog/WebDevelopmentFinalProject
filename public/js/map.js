// Food-spot map: plots markers from the DB and lets any logged-in user add/remove pins (req 33.iii).
(function () {
  const form = document.getElementById('locationForm');
  const list = document.getElementById('locationList');
  const errorBox = document.getElementById('locationError');
  if (!form || !list) return;

  let map = null;
  const markers = {}; // locationId -> google.maps.Marker

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderList(locations, myId) {
    list.innerHTML = locations.map((loc) => `
      <li class="location-item" data-id="${loc._id}">
        <div>
          <strong>${escapeHtml(loc.name)}</strong>
          <span class="group-cat">${escapeHtml(loc.category)}</span>
          <p class="muted">${escapeHtml(loc.address)}</p>
        </div>
        ${loc.addedBy && loc.addedBy._id === myId ? `<span class="location-actions"><button class="location-edit" data-id="${loc._id}" data-name="${escapeHtml(loc.name)}" data-address="${escapeHtml(loc.address)}" data-category="${escapeHtml(loc.category)}" title="Edit">✎</button><button class="location-delete" data-id="${loc._id}" title="Remove">✕</button></span>` : ''}
      </li>`).join('') || '<p class="muted">No food spots yet — add the first one below.</p>';
  }

  function plotMarkers(locations) {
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
      const locations = await api('/api/locations');
      renderList(locations, form.dataset.myId);
      plotMarkers(locations);
    } catch (e) {
      errorBox.hidden = false;
      errorBox.textContent = 'Could not load food spots.';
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
      errorBox.hidden = false;
      errorBox.textContent = err.message;
    }
  });

  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('.location-delete');
    if (!btn) return;
    try {
      await api('/api/locations/' + btn.dataset.id, { method: 'DELETE' });
      loadLocations();
    } catch (err) {
      alert(err.message);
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

// --- edit a food spot (req 22: Update for the Location model) ---
(function () {
  const list = document.getElementById('locationList');
  const errorBox = document.getElementById('locationError');
  if (!list) return;

  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('.location-edit');
    if (!btn) return;

    const name = prompt('Name:', btn.dataset.name);
    if (name === null) return;
    const address = prompt('Address:', btn.dataset.address);
    if (address === null) return;
    const category = prompt('Category:', btn.dataset.category);
    if (category === null) return;

    try {
      await api('/api/locations/' + btn.dataset.id, {
        method: 'PUT',
        body: { name: name.trim(), address: address.trim(), category: (category || '').trim() },
      });
      window.location.reload(); // simplest way to refresh both the list and the markers
    } catch (err) {
      if (errorBox) { errorBox.hidden = false; errorBox.textContent = err.message; }
      else alert(err.message);
    }
  });
})();
