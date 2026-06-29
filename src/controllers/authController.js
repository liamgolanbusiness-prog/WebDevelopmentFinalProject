const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// Store only safe, non-sensitive fields on the session (never the password hash).
function sessionUser(user) {
  return { _id: user._id, username: user.username, displayName: user.displayName };
}

exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Register', error: null, values: {} });
};

exports.register = async (req, res, next) => {
  try {
    const { username = '', displayName = '', password = '' } = req.body;
    const cleanUsername = username.toLowerCase().trim();

    // Server-side validation (req 29)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/register', {
        title: 'Register',
        error: errors.array().map((e) => e.msg).join(' '),
        values: { username, displayName },
      });
    }

    // Unique username (friendly check; the unique index is the real safety net)
    const existing = await User.findOne({ username: cleanUsername });
    if (existing) {
      return res.status(409).render('auth/register', {
        title: 'Register',
        error: 'That username is already taken.',
        values: { username, displayName },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      passwordHash,
      displayName: displayName.trim() || cleanUsername,
    });

    req.session.user = sessionUser(user);
    res.redirect('/');
  } catch (e) {
    // Handle a race on the unique index gracefully (req 29: never crash)
    if (e && e.code === 11000) {
      return res.status(409).render('auth/register', {
        title: 'Register', error: 'That username is already taken.', values: { username: req.body.username },
      });
    }
    next(e);
  }
};

exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Login', error: null, values: {} });
};

exports.login = async (req, res, next) => {
  try {
    const { username = '', password = '' } = req.body;
    const cleanUsername = username.toLowerCase().trim();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/login', {
        title: 'Login', error: 'Please enter your username and password.', values: { username },
      });
    }

    const user = await User.findOne({ username: cleanUsername });
    // Same generic message whether the user is missing or the password is wrong (don't leak which).
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).render('auth/login', {
        title: 'Login', error: 'Invalid username or password.', values: { username },
      });
    }

    req.session.user = sessionUser(user);
    res.redirect('/');
  } catch (e) {
    next(e);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
};
