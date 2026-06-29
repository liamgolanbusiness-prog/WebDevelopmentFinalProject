const mongoose = require('mongoose');

// Connects to MongoDB. If MONGO_URI is missing we warn instead of crashing,
// so the scaffold still boots on day 1 before Atlas is configured.
module.exports = async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes('USER:PASS')) {
    console.warn('⚠️  MONGO_URI not configured. Copy .env.example → .env and fill it in. Booting without a database.');
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
  }
};
