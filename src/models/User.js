const mongoose = require('mongoose');

// Field names are a SHARED CONTRACT (plan §5). Do not rename without telling the team.
const userSchema = new mongoose.Schema(
  {
    username:     { type: String, required: true, unique: true, trim: true, minlength: 3 },
    passwordHash: { type: String, required: true },
    displayName:  { type: String, trim: true },
    bio:          { type: String, default: '' },
    avatarUrl:    { type: String, default: '' }, // data URL from the canvas avatar editor
    location:     { address: String, lat: Number, lng: Number },
    friends:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    groups:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],
  },
  { timestamps: true } // adds createdAt / updatedAt
);

module.exports = mongoose.model('User', userSchema);
