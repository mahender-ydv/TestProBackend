const mongoose = require('mongoose');

const testPaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    duration: {
      type: Number, // in minutes
      required: true
    },
    totalMarks: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TestPaper', testPaperSchema);
