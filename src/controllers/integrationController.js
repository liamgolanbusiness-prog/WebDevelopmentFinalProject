// Web Service integration (req 33.ii) — TheMealDB.
// We send a query to the external service and render what it sends back.
// The HTTP call is written here with Node's built-in fetch: no wrapper library,
// no iframe, no copied snippet.

const BASE = process.env.THEMEALDB_BASE || 'https://www.themealdb.com/api/json/v1/1';
const TIMEOUT_MS = 8000;

async function callMealDb(pathAndQuery) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE}${pathAndQuery}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      const err = new Error(`TheMealDB responded with ${response.status}`);
      err.upstream = true;
      throw err;
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// TheMealDB returns ingredients as strIngredient1..20 + strMeasure1..20 — flatten to a list.
function extractIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = String(meal[`strIngredient${i}`] || '').trim();
    const measure = String(meal[`strMeasure${i}`] || '').trim();
    if (ingredient) list.push(measure ? `${measure} ${ingredient}` : ingredient);
  }
  return list;
}

// Map their payload onto our own shape — the view never sees TheMealDB's field names.
function mapMeal(meal) {
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory || '',
    area: meal.strArea || '',
    thumb: meal.strMealThumb || '',
    tags: String(meal.strTags || '').split(',').map((t) => t.trim()).filter(Boolean),
    instructions: String(meal.strInstructions || '').trim(),
    ingredients: extractIngredients(meal),
    source: meal.strSource || meal.strYoutube || '',
  };
}

// GET /inspiration — the page
exports.page = (req, res) => {
  res.render('inspiration', { title: 'Recipe inspiration' });
};

// GET /api/inspiration?q=chicken
// With a query we hit search.php (we send data); with none we hit random.php.
exports.inspiration = async (req, res) => {
  const query = String(req.query.q || '').trim();
  try {
    const payload = query
      ? await callMealDb(`/search.php?s=${encodeURIComponent(query)}`)
      : await callMealDb('/random.php');

    // TheMealDB sends { meals: null } when nothing matches — normalise that to [].
    const meals = Array.isArray(payload.meals) ? payload.meals.map(mapMeal) : [];
    res.json({ ok: true, data: { source: 'TheMealDB', query, meals } });
  } catch (e) {
    const message = e.name === 'AbortError'
      ? 'TheMealDB took too long to answer — try again.'
      : 'Could not reach TheMealDB right now.';
    res.status(502).json({ ok: false, error: message });
  }
};
