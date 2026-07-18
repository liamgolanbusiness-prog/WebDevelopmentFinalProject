require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

// A crash takes the whole demo down mid-defense, so log loudly and stay alive (req 29).
process.on('unhandledRejection', (reason) => {
  const detail = reason && reason.message ? reason.message : reason;
  console.error('⚠️  Unhandled promise rejection (server stays up):', detail);
});
process.on('uncaughtException', (err) => {
  console.error('⚠️  Uncaught exception (server stays up):', err.message);
});

// Listen first, then connect. The database dials in the background and retries,
// so a slow or unreachable DB can never stop the site from booting.
app.listen(PORT, () => {
  console.log(`🍴 ForkFeed running on http://localhost:${PORT}`);
});
connectDB();
