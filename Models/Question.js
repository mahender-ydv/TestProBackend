const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    testPaperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestPaper',
      required: true
    },
    questionText: {
      type: String,
      required: true,
      trim: true
    },
    options: {
      type: [String],
      validate: [arr => arr.length === 4, 'Must provide exactly 4 options'],
      required: true
    },
    correctAnswer: {
      type: String,
      required: true
    },
    marks: {
      type: Number,
      default: 4
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Question', questionSchema);
