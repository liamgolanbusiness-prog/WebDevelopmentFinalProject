// Seed script (req 28) — fills the DB to a realistic social-network volume:
// 14 users, 7 groups, 50 posts, ~2-5 comments per post, and 10 map locations.
//
// Recipe names and photos come from TheMealDB — the same Web Service the app
// consumes for req 33.ii — so every image is a real dish that matches its title.
// If TheMealDB is unreachable we fall back to the static list below and skip the
// photos, so seeding still works offline.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Group = require('../src/models/Group');
const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');
const Location = require('../src/models/Location');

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

const GROUPS = [
  ['Italian Lovers', 'Italian', 'Pasta, pizza and everything in between.'],
  ['Vegan Kitchen', 'Vegan', 'Plant-based recipes that actually taste good.'],
  ['Street Food Hunters', 'Street Food', 'The best food is usually from a cart.'],
  ['Dessert Club', 'Dessert', 'No such thing as too much sugar.'],
  ['BBQ & Grill', 'BBQ', 'Low and slow, or hot and fast.'],
  ['Asian Flavors', 'Asian', 'Ramen, curry, dumplings, and more.'],
  ['Weekend Bakers', 'Baking', 'Sourdough, challah, and everything that needs to rise.'],
];

const TITLES = [
  'Quick Aglio e Olio', 'Shakshuka for One', 'Crispy Falafel', 'Miso Ramen Bowl',
  'Classic Margherita', 'Smoky BBQ Ribs', 'Vegan Buddha Bowl', 'Lemon Tahini Salad',
  'Chocolate Babka', 'Grandma\'s Chicken Soup', 'Spicy Kimchi Fried Rice', 'Sourdough Starter Guide',
  'Grilled Halloumi Skewers', 'Mango Sticky Rice', 'Roasted Tomato Soup', 'Homemade Hummus',
  'Butter Chicken', 'Pad Thai Night', 'Cinnamon Rolls', 'Shrimp Tacos',
  'Mediterranean Couscous', 'Beef Bourguignon', 'Cauliflower Wings', 'Banana Bread',
  'Kimchi Pancakes', 'Zaatar Manakish', 'Baba Ganoush', 'Tiramisu Classic',
  'Pulled Pork Sliders', 'Green Shakshuka', 'Malabi', 'Sabich Sandwich',
  'Thai Green Curry', 'Focaccia with Rosemary', 'Stuffed Vine Leaves', 'Katsu Curry',
  'Loaded Nachos', 'Peach Galette', 'Harissa Roasted Carrots', 'Bourekas',
  'Jerusalem Bagel', 'Orange Olive Oil Cake', 'Chili Con Carne', 'Grilled Corn Elote',
  'Cheese Fondue', 'Miso Glazed Salmon', 'Watermelon Feta Salad', 'Knafeh',
  'Spinach Fatayer', 'Basbousa',
];

const TAGS = ['quick', 'vegan', 'italian', 'spicy', 'dessert', 'healthy', 'comfort-food', 'grill', 'asian', 'baking'];
const INGREDIENTS = ['garlic', 'olive oil', 'onion', 'tomato', 'chili flakes', 'lemon', 'tahini', 'soy sauce', 'ginger', 'flour', 'sugar', 'butter', 'cumin', 'paprika', 'cilantro'];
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

const MEALDB = process.env.THEMEALDB_BASE || 'https://www.themealdb.com/api/json/v1/1';
const MEAL_CATEGORIES = ['Seafood', 'Vegetarian', 'Beef', 'Chicken', 'Pasta', 'Breakfast', 'Dessert', 'Side'];

// Pull real dishes (name + photo) from TheMealDB so the seeded feed shows actual food.
async function fetchRealMeals() {
  const meals = [];
  const seen = new Set();
  for (const category of MEAL_CATEGORIES) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${MEALDB}/filter.php?c=${encodeURIComponent(category)}`, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const payload = await res.json();
      for (const m of payload.meals || []) {
        const name = String(m.strMeal || '').trim();
        if (!name || seen.has(name) || !m.strMealThumb) continue;
        seen.add(name);
        meals.push({ name, thumb: m.strMealThumb, category });
      }
    } catch (e) {
      // one bad category should not abort the whole seed
    }
  }
  return meals;
}

(async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('USER:PASS')) {
    console.error('Set a real MONGO_URI in .env first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Fetching real dishes from TheMealDB…');
  const realMeals = await fetchRealMeals();
  console.log(realMeals.length
    ? `✅ ${realMeals.length} real dishes with photos fetched`
    : '⚠️  TheMealDB unreachable — falling back to the static titles, posts will have no photos');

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
  for (let i = 0; i < 50; i += 1) {
    const author = pick(users);
    const inGroup = Math.random() < 0.6 ? pick(groups.filter((g) => g.members.some((id) => String(id) === String(author._id)))) : null;
    // Prefer a real dish (name + matching photo) from TheMealDB.
    const meal = realMeals.length ? realMeals[i % realMeals.length] : null;
    const roll = Math.random();
    // Only promote a post to "image" when we actually have a photo for it.
    let type = roll < 0.5 ? 'text' : roll < 0.9 ? 'image' : 'video';
    if (type === 'image' && !meal) type = 'text';
    const mediaUrl = type === 'image'
      ? meal.thumb
      : type === 'video'
        ? 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
        : '';
    const post = await Post.create({
      author: author._id,
      group: inGroup ? inGroup._id : undefined,
      type,
      title: meal ? meal.name : TITLES[i % TITLES.length],
      body: 'A family favorite, adjusted over the years. Simple ingredients, big flavor — great for a weeknight or when you want to impress with minimal effort.',
      ingredients: pickSome(INGREDIENTS, 3, 7),
      tags: pickSome(TAGS, 2, 4),
      mediaUrl,
      prepTime: pickInt(10, 90),
      likes: pickSome(users, 0, 8).map((u) => u._id),
      createdAt: daysAgo(pickInt(0, 29)),
    });
    posts.push(post);
  }
  console.log(`✅ ${posts.length} posts created`);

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
