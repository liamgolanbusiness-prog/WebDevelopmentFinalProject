const mongoose = require('mongoose');

// The mandatory full-CRUD-via-UI model (req 21). Supports text / image / video types.
const postSchema = new mongoose.Schema(
  {
    author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group:       { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    type:        { type: String, enum: ['text', 'image', 'video'], default: 'text' },
    title:       { type: String, required: true, trim: true },
    body:        { type: String, default: '' }, // recipe instructions
    ingredients: [{ type: String }],
    tags:        [{ type: String }],            // cuisine / diet tags (advanced search)
    mediaUrl:    { type: String, default: '' }, // uploaded image/video path
    prepTime:    { type: Number, default: 0 },  // minutes (advanced search)
    location:    { address: String, lat: Number, lng: Number }, // for the map page
    likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
