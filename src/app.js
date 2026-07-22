const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const morgan = require('morgan');

const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// ---- View engine (EJS) ----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---- Core middleware ----
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method')); // real PUT/DELETE from HTML forms (?_method=PUT)
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---- Sessions (login). Uses Mongo store when a DB is configured. ----
const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 7 }, // 1 week
};
if (process.env.MONGO_URI && !process.env.MONGO_URI.includes('USER:PASS')) {
  try {
    const store = MongoStore.create({ mongoUrl: process.env.MONGO_URI });
    // connect-mongo surfaces connection trouble here; log it instead of letting it
    // bubble up as an uncaught error and kill the process (req 29).
    store.on('error', (err) => console.error('⚠️  Session store error:', err.message.split('\n')[0]));
    sessionConfig.store = store;
  } catch (err) {
    console.error('⚠️  Could not create the Mongo session store, using in-memory sessions:', err.message);
  }
}
// Safe default so a view never sees `currentUser` as undefined. If the session
// store is unreachable the per-request middleware below can be skipped, and
// partials/nav.ejs would otherwise throw a ReferenceError while rendering the
// very error page we are trying to show.
app.locals.currentUser = null;

// If the session store is unreachable (Mongo down), express-session calls next(err)
// and the request skips straight to the error handler. Swallow that instead and
// carry on without a session, so dbGuard can return the clean 503 page.
const sessionMiddleware = session(sessionConfig);
app.use((req, res, next) => {
  sessionMiddleware(req, res, (err) => {
    if (err) {
      console.error('⚠️  Session unavailable (continuing without one):', err.message.split('\n')[0]);
      // Leave req.session falsy on purpose: express-session patches res.end and
      // calls req.session.touch() for any truthy session, but short-circuits on
      // `if (!req.session) return _end(...)`. A stub object would therefore hang
      // the response. Readers must use `req.session && req.session.user`.
      req.session = undefined;
    }
    next();
  });
});

// Expose the logged-in user to every view as `currentUser`.
app.use((req, res, next) => {
  res.locals.currentUser = (req.session && req.session.user) || null;
  next();
});

// If the DB is down, fail fast with a clear message rather than hanging (req 29).
app.use(require('./middleware/dbGuard'));

// ---- Routes ----
app.use('/', require('./routes/index.routes'));
app.use('/', require('./routes/auth.routes'));
app.use('/users', require('./routes/user.routes'));
app.use('/profile', require('./routes/profile.routes'));
app.use('/api', require('./routes/apiUser.routes'));
app.use('/groups', require('./routes/group.routes'));
app.use('/search', require('./routes/search.routes'));
app.use('/api', require('./routes/apiSearch.routes'));
app.use('/api', require('./routes/apiGroup.routes'));
app.use('/stats', require('./routes/stats.routes'));
app.use('/api', require('./routes/apiStats.routes'));
app.use('/posts', require('./routes/post.routes'));
app.use('/api', require('./routes/api.routes'));
app.use('/map', require('./routes/map.routes'));
app.use('/api', require('./routes/apiLocation.routes'));
app.use('/inspiration', require('./routes/inspiration.routes'));
app.use('/api', require('./routes/apiIntegration.routes'));
app.use('/facebook', require('./routes/facebook.routes'));
app.use('/api', require('./routes/apiFacebook.routes'));

// ---- Errors (keep the server alive on bad input — req 29) ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
