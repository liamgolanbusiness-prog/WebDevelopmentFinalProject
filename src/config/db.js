const mongoose = require('mongoose');

let attempts = 0;
let listenersAttached = false;

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  mongoose.connection.on('connected', () => console.log('✅ MongoDB connected'));
  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected — retrying in the background'));
  mongoose.connection.on('error', (err) => console.error('❌ MongoDB error:', err.message.split('\n')[0]));
}

// Connects to MongoDB and keeps retrying in the background.
// It never throws and never blocks: a database outage must not take the web
// server down or stop it from booting (req 29).
module.exports = function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes('USER:PASS')) {
    console.warn('⚠️  MONGO_URI is not configured. Copy .env.example → .env and fill it in.');
    return;
  }
  attachListeners();

  const tryConnect = async () => {
    attempts += 1;
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      attempts = 0;
    } catch (err) {
      const waitMs = Math.min(30000, 2000 * attempts); // back off, cap at 30s
      console.error(`❌ MongoDB connection failed (attempt ${attempts}): ${err.message.split('\n')[0]}`);
      console.error(`   Retrying in ${waitMs / 1000}s. The site stays up; DB-backed pages show a clear notice.`);
      setTimeout(tryConnect, waitMs).unref();
    }
  };

  tryConnect(); // deliberately not awaited — the server starts listening regardless
};
