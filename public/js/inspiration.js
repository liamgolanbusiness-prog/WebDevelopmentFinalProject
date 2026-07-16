// Recipe inspiration — talks to our /api/inspiration, which calls TheMealDB (req 33.ii + 30).
(function () {
  const form = document.getElementById('inspirationForm');
  const input = document.getElementById('inspirationQuery');
  const results = document.getElementById('inspirationResults');
  const status = document.getElementById('inspirationStatus');
  if (!form || !results) return;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function mealCard(meal) {
    const ingredients = meal.ingredients.slice(0, 8)
      .map((i) => `<li>${escapeHtml(i)}</li>`).join('');
    const more = meal.ingredients.length > 8 ? `<li class="muted">+${meal.ingredients.length - 8} more…</li>` : '';
    const steps = meal.instructions.length > 320 ? meal.instructions.slice(0, 320) + '…' : meal.instructions;
    return `
      <article class="meal-card">
        ${meal.thumb ? `<img class="meal-thumb" src="${escapeHtml(meal.thumb)}" alt="${escapeHtml(meal.name)}" loading="lazy" />` : ''}
        <div class="meal-body">
          <h3>${escapeHtml(meal.name)}</h3>
          <p class="tags">
            ${meal.category ? `<span class="tag">${escapeHtml(meal.category)}</span>` : ''}
            ${meal.area ? `<span class="tag">${escapeHtml(meal.area)}</span>` : ''}
            ${meal.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
          </p>
          <ul class="ingredients">${ingredients}${more}</ul>
          <p class="post-body">${escapeHtml(steps)}</p>
          ${meal.source ? `<a class="btn btn-ghost" href="${escapeHtml(meal.source)}" target="_blank" rel="noopener noreferrer">Full recipe ↗</a>` : ''}
        </div>
      </article>`;
  }

  async function load(query) {
    status.hidden = false;
    status.textContent = query ? `Asking TheMealDB for “${query}”…` : 'Fetching a random dish…';
    results.innerHTML = '';
    try {
      const data = await api('/api/inspiration' + (query ? '?q=' + encodeURIComponent(query) : ''));
      if (!data.meals.length) {
        status.textContent = `TheMealDB has nothing for “${query}”. Try another ingredient.`;
        return;
      }
      status.textContent = `${data.meals.length} dish${data.meals.length === 1 ? '' : 'es'} from ${data.source}`;
      results.innerHTML = data.meals.map(mealCard).join('');
    } catch (e) {
      status.textContent = e.message;
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    load(input.value.trim());
  });

  document.getElementById('randomBtn').addEventListener('click', () => {
    input.value = '';
    load('');
  });

  // Show something the moment the page opens.
  document.addEventListener('DOMContentLoaded', () => load(''));
})();
