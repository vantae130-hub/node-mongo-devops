// Mongoose model: describes what one note looks like in MongoDB.
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  { text: { type: String, required: true, trim: true, maxlength: 200 } },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

module.exports = mongoose.model('Note', noteSchema);
