const mongoose = require('mongoose');

// A cuisine community. `creator` is the manager (extended powers — req 26).
const groupSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    category:    { type: String, default: 'General' }, // e.g. Italian, Vegan, Street Food
    coverUrl:    { type: String, default: '' },
    creator:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Group', groupSchema);
