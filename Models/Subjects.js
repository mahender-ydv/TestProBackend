// models/Subject.js

const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true        // Adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('Subject', subjectSchema);
