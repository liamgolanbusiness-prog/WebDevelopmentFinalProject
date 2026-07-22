// Seed script (req 28) — fills the DB to a realistic social-network volume:
// 14 users, 7 groups, 50 posts, ~2-5 comments per post, and 10 map locations.
//
// Every seeded post is a complete recipe: a real dish name, a photo of that
// dish, the ingredients that dish actually needs, and step-by-step instructions
// written the way a person writes them. All of it comes from TheMealDB — the
// same Web Service the app consumes for req 33.ii — via lookup.php, which
// returns the full recipe rather than just the name and picture.
//
// If TheMealDB is unreachable we fall back to scripts/recipes.js, a hand-written
// library of complete recipes, so an offline seed still produces real
// instructions (just without the photos).
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Group = require('../src/models/Group');
const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');
const Location = require('../src/models/Location');
const FALLBACK_RECIPES = require('./recipes');

const POST_COUNT = 50;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function pickSome(arr, min, max) {
  const n = Math.min(arr.length, min + Math.floor(Math.random() * (max - min + 1)));
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}
function pickInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000 - pickInt(0, 23) * 60 * 60 * 1000);
}

const USERS = [
  ['alice', 'Alice Green', 'Home cook, weeknight pasta specialist.'],
  ['bob', 'Bob Kaplan', 'BBQ or nothing.'],
  ['carla', 'Carla Nunez', 'Vegan since 2019 — ask me anything.'],
  ['dan', 'Dan Cohen', 'Street food hunter.'],
  ['elena', 'Elena Petrova', 'Baking is my therapy.'],
  ['farid', 'Farid Haddad', 'Spice trader in another life.'],
  ['gila', 'Gila Mor', 'Sunday brunch enthusiast.'],
  ['hana', 'Hana Suzuki', 'Ramen every day, no regrets.'],
  ['ivan', 'Ivan Petrenko', 'Grill master, borscht purist.'],
  ['jana', 'Jana Novak', 'Dessert-first philosophy.'],
  ['kobi', 'Kobi Azulay', 'Shuk regular, hummus critic.'],
  ['liron', 'Liron Bar', 'Fermentation hobbyist.'],
  ['maya', 'Maya Ash', 'Street food + fine dining, both valid.'],
  ['noam', 'Noam Peretz', 'Grew up in a bakery, never left.'],
];

// Carla's bio says vegan, so she never gets handed a beef recipe.
const MEAT_FREE_ONLY = ['carla'];

const GROUPS = [
  ['Italian Lovers', 'Italian', 'Pasta, pizza and everything in between.'],
  ['Vegan Kitchen', 'Vegan', 'Plant-based recipes that actually taste good.'],
  ['Street Food Hunters', 'Street Food', 'The best food is usually from a cart.'],
  ['Dessert Club', 'Dessert', 'No such thing as too much sugar.'],
  ['BBQ & Grill', 'BBQ', 'Low and slow, or hot and fast.'],
  ['Asian Flavors', 'Asian', 'Ramen, curry, dumplings, and more.'],
  ['Weekend Bakers', 'Baking', 'Sourdough, challah, and everything that needs to rise.'],
];

const COMMENT_TEXTS = [
  'Made this last night, amazing!', 'Adding this to my weekly rotation.', 'How long does this keep in the fridge?',
  'Tried it with less chili, still great.', 'This is now my go-to recipe.', 'Can I substitute the tahini?',
  'Looks incredible 😍', 'Saving this for the weekend.', 'My kids actually ate this, huge win.',
  'What would you pair this with?', 'Best version of this I\'ve tried.', 'Needs more garlic imo.',
];

const CITY_SPOTS = [
  ['Falafel Gina', '48 King George St, Tel Aviv', 32.0716, 34.7735, 'Street Food'],
  ['HaBasta Market', 'HaCarmel Market, Tel Aviv', 32.0679, 34.7686, 'Market'],
  ['Miznon', '30 King George St, Tel Aviv', 32.0731, 34.7738, 'Street Food'],
  ['Machneyuda', '10 Beit Yaakov St, Jerusalem', 31.7857, 35.2135, 'Fine Dining'],
  ['Mahane Yehuda Market', 'Jerusalem', 31.7857, 35.2140, 'Market'],
  ['Container Haifa Port', 'Haifa Port, Haifa', 32.8225, 35.0104, 'Bar & Grill'],
  ['Shuk HaTikva', 'HaTikva Market, Tel Aviv', 32.0489, 34.7807, 'Street Food'],
  ['Abu Hassan Hummus', '1 HaDolphin St, Jaffa', 32.0512, 34.7515, 'Hummus'],
  ['Kalamata Greek Taverna', 'Old Jaffa, Tel Aviv', 32.0533, 34.7519, 'Greek'],
  ['Anita Gelato', '90 Yehuda HaLevi St, Tel Aviv', 32.0623, 34.7735, 'Dessert'],
];

// ---------------------------------------------------------------------------
// The human voice: a short personal note above the steps, the way people
// actually open a recipe post. Bucketed by cooking time so a four-hour braise
// never gets introduced as a fast weeknight dinner.
// ---------------------------------------------------------------------------
const INTROS = {
  quick: [
    'Weeknight staple in this house. On the table before anyone has finished asking what\'s for dinner.',
    'I make this at least once a week and I\'ve stopped pretending otherwise.',
    'Came home starving and had this done in under half an hour. Writing it down before I forget what I did.',
    'Faster than waiting for a delivery, which is the only reason I ever learned it.',
    'Short recipe, few ingredients, nowhere to hide — so buy decent ones.',
    'This is what I cook when I can\'t be bothered to cook.',
    'Learned this from a flatmate years ago and it never left the rotation.',
    'Cheap, fast, and genuinely good. I checked, that combination is allowed.',
    'Twenty minutes, one pan, and I still had time to eat it sitting down.',
    'Posting this mostly so I stop texting people the steps one at a time.',
    'The kind of thing you make on a Tuesday and think about again on Wednesday.',
    'No special equipment, no shopping trip. Everything here was already in the cupboard.',
  ],
  medium: [
    'Made this again on Sunday and finally wrote the steps down properly.',
    'Took me a few goes to get right, so here it is with my mistakes already removed.',
    'A friend talked me through this over the phone once and I\'ve made it ever since.',
    'Nothing complicated here, it just wants your attention at the right moments.',
    'I tweak this every single time. This version is the one I\'d serve to guests.',
    'Adapted from my mum\'s version, which had no measurements in it at all.',
    'Worth the extra pan. I\'ve tried the shortcut version and it isn\'t the same.',
    'My go-to when someone\'s coming over and I want it to look like more effort than it was.',
    'Been making this for years and only recently worked out which bits actually matter.',
    'Wrote this one out properly because three people asked for it after last month.',
    'Looks fussy written down, but it\'s really just a few things done in the right order.',
    'I burnt the first batch, so step three is written in slightly bitter capital letters in my notebook.',
    'Sunday cooking. Not hard, just unhurried.',
    'The measurements are a starting point. I never make it exactly the same way twice.',
  ],
  long: [
    'A weekend project, not a weeknight one. Put some music on first.',
    'This takes most of an afternoon and almost none of it is actual work.',
    'Long recipe, but the oven does the hard part while you get on with your day.',
    'I only make this a few times a year and every time I wonder why not more often.',
    'Plan ahead for this one — it needs time far more than it needs skill.',
    'First time I made this I rushed it and it showed. Second time I let it take as long as it wanted.',
    'Cooked it for eight people last weekend and there was nothing left, which I\'m taking as a good sign.',
    'Set aside an afternoon. Most of it is waiting, and the waiting is the recipe.',
    'Start this in the morning and forget about it. That is genuinely the technique.',
    'My grandmother made this without a timer or a thermometer. I use both and it\'s still not as good.',
  ],
};

const TAG_FIXES = {
  desert: 'dessert', cheasy: 'cheesy', brakfast: 'breakfast',
  chocholate: 'chocolate', pudding: 'dessert', meat: 'comfort-food',
};

const CLOSERS = [
  'Leftovers are better than the original, if there are any.',
  'Happy to answer questions in the comments.',
  'If you make it, tell me what you changed — I steal ideas shamelessly.',
  'Doubles fine, freezes fine, disappears fast.',
  'Adjust the salt at the end, not the beginning.',
  'The photo doesn\'t do it justice, as usual.',
  'Third attempt was the good one. Persevere.',
  'Ate it standing over the pan. No regrets.',
  'My kitchen looked like a crime scene afterwards. Still worth it.',
  'The recipe is a guide, not a contract.',
];

const MEALDB = process.env.THEMEALDB_BASE || 'https://www.themealdb.com/api/json/v1/1';
const MEAL_CATEGORIES = ['Seafood', 'Vegetarian', 'Beef', 'Chicken', 'Pasta', 'Breakfast', 'Dessert', 'Side'];

const MEAT_WORDS = /\b(beef|pork|chicken|lamb|veal|bacon|ham|sausage|chorizo|prawn|shrimp|fish|salmon|tuna|anchov|cod|squid|mussel|gelatin|duck|turkey|mince|steak|oxtail|liver)/i;
const AREA_TAGS = {
  Italian: 'italian', Japanese: 'asian', Chinese: 'asian', Thai: 'asian', Vietnamese: 'asian',
  Malaysian: 'asian', Filipino: 'asian', Korean: 'asian', Indian: 'indian', Mexican: 'mexican',
  French: 'french', Greek: 'greek', Spanish: 'spanish', Turkish: 'middle-eastern',
  Moroccan: 'middle-eastern', Egyptian: 'middle-eastern', Tunisian: 'middle-eastern',
  American: 'american', British: 'british', Irish: 'irish', Polish: 'polish',
  Portuguese: 'portuguese', Russian: 'russian', Croatian: 'croatian', Dutch: 'dutch',
  Jamaican: 'caribbean', Canadian: 'american', Ukrainian: 'ukrainian',
};
const CATEGORY_TAGS = {
  Vegan: 'vegan', Vegetarian: 'vegetarian', Dessert: 'dessert', Seafood: 'seafood',
  Beef: 'beef', Pork: 'pork', Lamb: 'lamb', Chicken: 'chicken', Pasta: 'pasta',
  Breakfast: 'brunch', Side: 'side', Starter: 'starter',
};
// Which group a dish belongs in, in priority order.
const GROUP_RULES = [
  ['Vegan', (r) => r.tags.includes('vegan')],
  ['Dessert', (r) => r.tags.includes('dessert')],
  ['Italian', (r) => r.tags.includes('italian') || r.tags.includes('pasta')],
  ['Asian', (r) => r.tags.includes('asian') || r.tags.includes('indian')],
  ['BBQ', (r) => r.tags.includes('grill') || r.tags.includes('bbq')],
  ['Baking', (r) => r.tags.includes('baking')],
  ['Street Food', (r) => r.tags.includes('street-food')],
];

// TheMealDB stores ingredients as strIngredient1..20 + strMeasure1..20.
function extractIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = String(meal[`strIngredient${i}`] || '').trim();
    const measure = String(meal[`strMeasure${i}`] || '').trim();
    if (ingredient) list.push(measure ? `${measure} ${ingredient}` : ingredient);
  }
  return list.slice(0, 14);
}

// Their instructions arrive as one prose blob with \r\n breaks, sometimes
// already numbered, sometimes with a "Tips:" section stuck on the end.
// Turn that into a clean list of steps plus an optional closing tip.
function splitSteps(raw) {
  let text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return { steps: [], tip: '' };

  let tip = '';
  const tipHeader = text.match(/\n\s*(?:pro\s+)?(?:tips?|notes?|serving suggestions?)\s*:?\s*\n([\s\S]+)$/i);
  if (tipHeader) {
    tip = tipHeader[1].replace(/\s+/g, ' ').trim();
    text = text.slice(0, tipHeader.index).trim();
  }

  let parts = text.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  // Some entries are a single wall of text — break those on sentence ends and
  // pair the sentences up so the steps aren't absurdly short.
  if (parts.length < 3) {
    const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    parts = [];
    for (let i = 0; i < sentences.length; i += 2) parts.push(sentences.slice(i, i + 2).join(' '));
  }

  const steps = parts
    .map((s) => s.replace(/^(?:step\s*)?\d+\s*[.):\-]\s*/i, '').trim())
    .filter((s) => s.length > 4)
    // Drop the leftovers of the original page: ingredient lists that got pasted
    // into the method, and bare section headers like "For the sauce:".
    .filter((s) => !/^(?:add'?l|additional|extra)\s+ingredients?\b/i.test(s))
    .filter((s) => !/^ingredients?\s*:/i.test(s))
    .filter((s) => !(s.length < 40 && s.endsWith(':')));

  // Keep it readable — whole steps only, never a sentence cut in half.
  const trimmed = [];
  let total = 0;
  for (const step of steps) {
    if (trimmed.length >= 3 && total + step.length > 1100) break;
    trimmed.push(step);
    total += step.length;
  }
  return { steps: trimmed, tip: tip.length > 200 ? '' : tip };
}

// There's no cooking time in TheMealDB's payload, so estimate one. The number
// only has to be believable — but it also picks which intro the post gets, so a
// stir-fry must never come out looking like an all-day braise.
function estimatePrepTime(steps, text) {
  let bonus = 0;
  if (/\boven\b|\bbake|\broast/i.test(text)) bonus = Math.max(bonus, 15);
  if (/\bsimmer|\bbraise|\bstew\b/i.test(text)) bonus = Math.max(bonus, 20);
  if (/\bprove\b|\brise\b|\bmarinat/i.test(text)) bonus = Math.max(bonus, 25);
  let minutes = 10 + Math.min(steps.length, 10) * 5 + bonus;

  // A recipe that talks in hours really is a long one — trust that over the guess.
  const hours = text.match(/(\d+)\s*(?:hours?|hrs?)\b/i);
  if (hours) minutes = Math.max(minutes, 60 * Math.min(4, parseInt(hours[1], 10)) + 30);
  if (/\bovernight\b/i.test(text)) minutes = Math.max(minutes, 150);

  minutes = Math.max(15, Math.min(240, minutes));
  return Math.round(minutes / 5) * 5;
}

function deriveTags(meal, ingredients, text, prepTime) {
  const tags = new Set();
  String(meal.strTags || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
    .forEach((t) => tags.add(TAG_FIXES[t] || t.replace(/\s+/g, '-')));
  if (AREA_TAGS[meal.strArea]) tags.add(AREA_TAGS[meal.strArea]);
  if (CATEGORY_TAGS[meal.strCategory]) tags.add(CATEGORY_TAGS[meal.strCategory]);
  if (/\bbak(e|ed|ing)\b|\boven\b|\bdough\b/i.test(text)) tags.add('baking');
  if (/\bgrill|barbecue|bbq\b/i.test(text)) tags.add('grill');
  if (/chill?i|cayenne|jalape|harissa|sriracha/i.test(`${text} ${ingredients.join(' ')}`)) tags.add('spicy');
  if (prepTime <= 30) tags.add('quick');
  if (!tags.size) tags.add('home-cooking');
  return [...tags].slice(0, 4);
}

function isMeatFree(category, ingredients) {
  if (['Beef', 'Pork', 'Chicken', 'Lamb', 'Seafood', 'Goat'].includes(category)) return false;
  return !MEAT_WORDS.test(ingredients.join(' '));
}

// Normalise a TheMealDB payload into the same shape as scripts/recipes.js.
function toRecipe(meal) {
  const { steps, tip } = splitSteps(meal.strInstructions);
  if (steps.length < 3) return null; // no real instructions -> not usable as a recipe
  const ingredients = extractIngredients(meal);
  if (ingredients.length < 3) return null;
  // Derive from the steps we actually keep, so the tags and the time always
  // describe what the reader can see on the page.
  const text = `${steps.join(' ')} ${meal.strMeal}`;
  const prepTime = estimatePrepTime(steps, text);
  return {
    name: String(meal.strMeal).trim(),
    thumb: meal.strMealThumb || '',
    category: meal.strCategory || '',
    area: meal.strArea || '',
    ingredients,
    steps,
    tip,
    prepTime,
    tags: deriveTags(meal, ingredients, text, prepTime),
    meatFree: isMeatFree(meal.strCategory, ingredients),
  };
}

// Shuffle the voice pools once per run, then hand them out in rotation, so a
// line is never reused until the whole pool has been through.
const VOICE = {
  quick: [...INTROS.quick].sort(() => Math.random() - 0.5),
  medium: [...INTROS.medium].sort(() => Math.random() - 0.5),
  long: [...INTROS.long].sort(() => Math.random() - 0.5),
  closers: [...CLOSERS].sort(() => Math.random() - 0.5),
};
const cursors = { quick: 0, medium: 0, long: 0, closers: 0 };
function nextLine(pool) {
  const line = VOICE[pool][cursors[pool] % VOICE[pool].length];
  cursors[pool] += 1;
  return line;
}

// The post body: the author's own note, then numbered steps, then the tip.
function buildBody(recipe, index) {
  const bucket = recipe.prepTime <= 30 ? 'quick' : recipe.prepTime <= 90 ? 'medium' : 'long';
  const steps = recipe.steps.map((step, i) => `${i + 1}. ${step}`).join('\n');
  const lines = [nextLine(bucket), '', steps];
  if (recipe.tip) lines.push('', `Tip — ${recipe.tip}`);
  if (index % 2 === 0) lines.push('', nextLine('closers'));
  return lines.join('\n');
}

async function mapWithLimit(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      out[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return out.filter(Boolean);
}

async function getJson(url, ms = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    return res.ok ? await res.json() : null;
  } catch (e) {
    return null; // one bad request should never abort the whole seed
  } finally {
    clearTimeout(timer);
  }
}

// filter.php gives us ids per category; lookup.php gives the full recipe for
// each id. We take the ids category by category so the feed isn't all beef.
async function fetchRecipes(wanted) {
  const perCategory = [];
  for (const category of MEAL_CATEGORIES) {
    const payload = await getJson(`${MEALDB}/filter.php?c=${encodeURIComponent(category)}`);
    const ids = (payload && payload.meals ? payload.meals : []).map((m) => m.idMeal);
    if (ids.length) perCategory.push(ids.sort(() => Math.random() - 0.5));
  }
  if (!perCategory.length) return [];

  const ids = [];
  const deepest = Math.max(...perCategory.map((list) => list.length));
  for (let round = 0; round < deepest && ids.length < wanted; round += 1) {
    for (const list of perCategory) {
      if (list[round]) ids.push(list[round]);
      if (ids.length >= wanted) break;
    }
  }

  const recipes = await mapWithLimit(ids, 6, async (id) => {
    const payload = await getJson(`${MEALDB}/lookup.php?i=${id}`);
    const meal = payload && payload.meals && payload.meals[0];
    return meal ? toRecipe(meal) : null;
  });

  const seen = new Set();
  return recipes.filter((r) => !seen.has(r.name) && seen.add(r.name));
}

function fallbackRecipes() {
  return FALLBACK_RECIPES.map((r) => ({
    ...r,
    thumb: '',
    tip: '',
    meatFree: isMeatFree(r.category, r.ingredients),
  }));
}

(async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('USER:PASS')) {
    console.error('Set a real MONGO_URI in .env first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Fetching full recipes from TheMealDB…');
  // Ask for extra — some entries get dropped for having no usable instructions.
  let recipes = await fetchRecipes(POST_COUNT + 20);
  if (recipes.length < POST_COUNT) {
    console.log(`⚠️  Only ${recipes.length} usable recipes from TheMealDB — topping up from the local library (those posts have no photo).`);
    recipes = recipes.concat(fallbackRecipes());
  } else {
    console.log(`✅ ${recipes.length} complete recipes fetched (ingredients + instructions + photo)`);
  }

  console.log('Clearing collections…');
  await Promise.all([
    User.deleteMany({}),
    Group.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Location.deleteMany({}),
  ]);

  // ---- Users ----
  const passwordHash = await bcrypt.hash('password123', 10);
  const users = [];
  for (const [username, displayName, bio] of USERS) {
    users.push(await User.create({ username, passwordHash, displayName, bio }));
  }
  console.log(`✅ ${users.length} users created`);

  // ---- Friends (mutual, random graph) ----
  for (const user of users) {
    const friends = pickSome(users.filter((u) => String(u._id) !== String(user._id)), 2, 5);
    for (const friend of friends) {
      if (!user.friends.some((id) => String(id) === String(friend._id))) user.friends.push(friend._id);
      if (!friend.friends.some((id) => String(id) === String(user._id))) friend.friends.push(user._id);
    }
  }
  await Promise.all(users.map((u) => u.save()));
  console.log('✅ Friend graph built');

  // ---- Groups ----
  const groups = [];
  for (const [name, category, description] of GROUPS) {
    const creator = pick(users);
    const members = pickSome(users, 3, 8);
    if (!members.some((m) => String(m._id) === String(creator._id))) members.push(creator);
    const group = await Group.create({ name, category, description, creator: creator._id, members: members.map((m) => m._id) });
    groups.push(group);
    for (const member of members) {
      if (!member.groups.some((id) => String(id) === String(group._id))) member.groups.push(group._id);
    }
  }
  await Promise.all(users.map((u) => u.save()));
  console.log(`✅ ${groups.length} groups created`);

  // ---- Posts ----
  const posts = [];
  for (let i = 0; i < POST_COUNT; i += 1) {
    const recipe = recipes[i % recipes.length];

    // Don't hand a vegan a brisket recipe.
    const candidates = recipe.meatFree ? users : users.filter((u) => !MEAT_FREE_ONLY.includes(u.username));
    const author = pick(candidates);

    // Post it in a group that matches the dish when the author is in one.
    const myGroups = groups.filter((g) => g.members.some((id) => String(id) === String(author._id)));
    const wantedCategory = (GROUP_RULES.find(([, matches]) => matches(recipe)) || [])[0];
    const matching = myGroups.filter((g) => g.category === wantedCategory);
    const inGroup = Math.random() < 0.6 && myGroups.length
      ? (matching.length ? pick(matching) : pick(myGroups))
      : null;

    const roll = Math.random();
    // Only promote a post to "image" when we actually have a photo for it.
    let type = roll < 0.5 ? 'text' : roll < 0.9 ? 'image' : 'video';
    if (type === 'image' && !recipe.thumb) type = 'text';
    const mediaUrl = type === 'image'
      ? recipe.thumb
      : type === 'video'
        ? 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
        : '';

    const post = await Post.create({
      author: author._id,
      group: inGroup ? inGroup._id : undefined,
      type,
      title: recipe.name,
      body: buildBody(recipe, i),
      ingredients: recipe.ingredients,
      tags: recipe.tags,
      mediaUrl,
      prepTime: recipe.prepTime,
      likes: pickSome(users, 0, 8).map((u) => u._id),
      createdAt: daysAgo(pickInt(0, 29)),
    });
    posts.push(post);
  }
  console.log(`✅ ${posts.length} posts created, every one with ingredients and instructions`);

  // ---- Comments ----
  let commentCount = 0;
  for (const post of posts) {
    const commenters = pickSome(users, 0, 5);
    for (const commenter of commenters) {
      await Comment.create({ post: post._id, author: commenter._id, text: pick(COMMENT_TEXTS) });
      commentCount += 1;
    }
  }
  console.log(`✅ ${commentCount} comments created`);

  // ---- Map locations ----
  const locations = [];
  for (const [name, address, lat, lng, category] of CITY_SPOTS) {
    locations.push(await Location.create({ name, address, lat, lng, category, addedBy: pick(users)._id }));
  }
  console.log(`✅ ${locations.length} map locations created`);

  console.log('\n🍴 Seed complete. Log in as any of:');
  console.log('   ' + USERS.map(([u]) => u).join(', '));
  console.log('   password: password123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
