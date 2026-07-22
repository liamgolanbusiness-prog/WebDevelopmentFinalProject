const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Location = require('../models/Location');

// GET /map — the map page; the API key is injected from the server, never hardcoded (req 33.iii)
exports.page = (req, res) => {
  res.render('map', { title: 'Food spots', key: process.env.GOOGLE_MAPS_KEY || '' });
};

// GET /api/locations — all pins, for plotting on the map
exports.list = async (req, res) => {
  try {
    const locations = await Location.find().sort({ createdAt: -1 }).populate('addedBy', 'username displayName');
    res.json({ ok: true, data: locations });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not load locations.' });
  }
};

// POST /api/locations — add a food spot
exports.create = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array().map((e) => e.msg).join(', ') });
    }
    const { name, address, lat, lng, category = 'General' } = req.body;
    const location = await Location.create({
      name: name.trim(),
      address: address.trim(),
      lat: Number(lat),
      lng: Number(lng),
      category: category.trim() || 'General',
      addedBy: req.session.user._id,
    });
    res.status(201).json({ ok: true, data: location });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not add location.' });
  }
};

// DELETE /api/locations/:id — only whoever added it may remove it
exports.remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Location not found.' });
    }
    const location = await Location.findById(req.params.id);
    if (!location) return res.status(404).json({ ok: false, error: 'Location not found.' });
    if (String(location.addedBy) !== String(req.session.user._id)) {
      return res.status(403).json({ ok: false, error: 'You can only remove locations you added.' });
    }
    await location.deleteOne();
    res.json({ ok: true, data: { deleted: true } });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not remove location.' });
  }
};

// PUT /api/locations/:id — only whoever added the spot may edit it (req 22: Update)
exports.update = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ ok: false, error: 'Location not found.' });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, error: errors.array().map((e) => e.msg).join(', ') });
    }
    const location = await Location.findById(req.params.id);
    if (!location) return res.status(404).json({ ok: false, error: 'Location not found.' });
    if (String(location.addedBy) !== String(req.session.user._id)) {
      return res.status(403).json({ ok: false, error: 'You can only edit locations you added.' });
    }
    const { name, address, category, lat, lng } = req.body;
    location.name = name.trim();
    location.address = address.trim();
    location.category = (category || '').trim() || 'General';
    if (lat !== undefined && lat !== '') location.lat = Number(lat);
    if (lng !== undefined && lng !== '') location.lng = Number(lng);
    await location.save();
    res.json({ ok: true, data: location });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Could not update location.' });
  }
};
