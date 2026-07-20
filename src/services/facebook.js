// Facebook Graph API integration (req 33.iv).
// We BROADCAST (publish a Page post when a recipe is created) and RECEIVE
// (read the Page's recent posts back and show them in the app).
// The HTTP calls are written here with Node's built-in fetch — no SDK, no iframe,
// no share/like buttons: those explicitly do not satisfy the requirement.

const GRAPH = 'https://graph.facebook.com/v21.0';
const TIMEOUT_MS = 8000;

function isConfigured() {
  return Boolean(process.env.FB_PAGE_ID && process.env.FB_PAGE_TOKEN);
}

// Never let a token end up in a log line or an error shown to a user.
function scrub(text) {
  const token = process.env.FB_PAGE_TOKEN;
  const str = String(text);
  return token ? str.split(token).join('[token]') : str;
}

async function callGraph(path, { method = 'GET', body } = {}) {
  if (!isConfigured()) {
    const err = new Error('Facebook is not configured (set FB_PAGE_ID and FB_PAGE_TOKEN in .env).');
    err.notConfigured = true;
    throw err;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${GRAPH}${path}`, {
      method,
      signal: controller.signal,
      headers: body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : undefined,
      body,
    });
    const payload = await response.json();
    if (!response.ok || payload.error) {
      throw new Error(scrub((payload.error && payload.error.message) || `Graph API returned ${response.status}`));
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

// Turn a recipe into the text we publish on the Page.
function composeMessage(post, author) {
  const lines = [`🍴 New recipe on ForkFeed: ${post.title}`];
  if (author) lines.push(`by ${author}`);
  if (post.prepTime) lines.push(`⏱ ${post.prepTime} min`);
  if (post.ingredients && post.ingredients.length) {
    lines.push(`🧂 ${post.ingredients.slice(0, 6).join(', ')}`);
  }
  if (post.body) {
    const body = String(post.body).trim();
    lines.push('', body.length > 300 ? `${body.slice(0, 300)}…` : body);
  }
  if (post.tags && post.tags.length) {
    lines.push('', post.tags.map((t) => `#${String(t).replace(/\s+/g, '')}`).join(' '));
  }
  return lines.join('\n');
}

// BROADCAST — publish to the Page's feed.
async function publishRecipe(post, author) {
  const body = new URLSearchParams({
    message: composeMessage(post, author),
    access_token: process.env.FB_PAGE_TOKEN,
  });
  const result = await callGraph(`/${process.env.FB_PAGE_ID}/feed`, { method: 'POST', body });
  return result; // { id: "<pageid>_<postid>" }
}

// RECEIVE — read the Page's own recent posts back.
// Note: we read /published_posts, not /feed. The /feed edge also returns posts made
// by *other people* on the Page, which additionally requires the "Page Public Content
// Access" review feature; /published_posts is covered by pages_read_engagement alone.
async function getRecentPosts(limit = 5) {
  const params = new URLSearchParams({
    fields: 'id,message,created_time,permalink_url',
    limit: String(limit),
    access_token: process.env.FB_PAGE_TOKEN,
  });
  const payload = await callGraph(`/${process.env.FB_PAGE_ID}/published_posts?${params}`);
  return (payload.data || []).map((p) => ({
    id: p.id,
    message: p.message || '(no text)',
    createdTime: p.created_time,
    permalink: p.permalink_url || '',
  }));
}

// Fire-and-forget wrapper used right after a recipe is saved. A Facebook outage
// must never break posting on ForkFeed itself (req 29), so this only logs.
function publishRecipeInBackground(post, author) {
  if (!isConfigured()) return;
  publishRecipe(post, author)
    .then((r) => console.log('📣 Shared recipe to Facebook Page:', r.id))
    .catch((e) => console.error('⚠️  Could not share to Facebook (post still saved):', scrub(e.message)));
}

module.exports = { isConfigured, publishRecipe, publishRecipeInBackground, getRecentPosts, composeMessage };
