// Seed script (req 28). This is a STARTER — P2 expands it to realistic volume
// (≥10 users, ≥6 groups, ≥40 posts + comments + locations) before the defense.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Group = require('../src/models/Group');
const Post = require('../src/models/Post');

(async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('USER:PASS')) {
    console.error('Set a real MONGO_URI in .env first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing collections…');
  await Promise.all([User.deleteMany({}), Group.deleteMany({}), Post.deleteMany({})]);

  const passwordHash = await bcrypt.hash('password123', 10);
  const alice = await User.create({ username: 'alice', passwordHash, displayName: 'Alice' });
  const bob   = await User.create({ username: 'bob',   passwordHash, displayName: 'Bob' });
  alice.friends.push(bob._id);
  await alice.save();

  const group = await Group.create({
    name: 'Italian Lovers', category: 'Italian',
    description: 'Pasta, pizza and everything in between.',
    creator: alice._id, members: [alice._id, bob._id],
  });
  alice.groups.push(group._id); bob.groups.push(group._id);
  await alice.save(); await bob.save();

  await Post.create({
    author: alice._id, group: group._id, type: 'text',
    title: 'Quick Aglio e Olio',
    body: 'Boil spaghetti. Gently fry sliced garlic in olive oil with chili. Toss together.',
    ingredients: ['spaghetti', 'garlic', 'olive oil', 'chili flakes'],
    tags: ['italian', 'pasta', 'quick'], prepTime: 15,
  });

  console.log('✅ Seed done. Try logging in as  alice / password123');
  console.log('   TODO (P2): expand to ≥10 users, ≥6 groups, ≥40 posts, comments & map locations.');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
