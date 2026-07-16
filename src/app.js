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
  sessionConfig.store = MongoStore.create({ mongoUrl: process.env.MONGO_URI });
}
app.use(session(sessionConfig));

// Expose the logged-in user to every view as `currentUser`.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

// ---- Routes ----
app.use('/', require('./routes/index.routes'));
app.use('/', require('./routes/auth.routes'));
app.use('/users', require('./routes/user.routes'));
app.use('/profile', require('./routes/profile.routes'));
app.use('/api', require('./routes/apiUser.routes'));
app.use('/groups', require('./routes/group.routes'));
app.use('/search', require('./routes/search.routes'));
app.use('/api', require('./routes/apiSearch.routes'));
// Mount these as you build them (keep routes thin → controllers):
// P1: app.use('/stats',  require('./routes/stats.routes'));
app.use('/posts', require('./routes/post.routes'));
app.use('/api', require('./routes/api.routes'));
app.use('/map', require('./routes/map.routes'));
app.use('/api', require('./routes/apiLocation.routes'));
app.use('/inspiration', require('./routes/inspiration.routes'));
app.use('/api', require('./routes/apiIntegration.routes'));

// ---- Errors (keep the server alive on bad input — req 29) ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
