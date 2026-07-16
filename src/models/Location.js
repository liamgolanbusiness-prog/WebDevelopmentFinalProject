const mongoose = require('mongoose');

// A food spot pinned on the map (req 33.iii). Owned by whoever added it.
const locationSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    address:  { type: String, required: true, trim: true },
    lat:      { type: Number, required: true },
    lng:      { type: Number, required: true },
    category: { type: String, default: 'General', trim: true },
    addedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Location', locationSchema);
