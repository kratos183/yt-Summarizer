const mongoose = require('mongoose');

const SummarySchema = new mongoose.Schema(
  {
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    videoId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'YouTube Video',
    },
    thumbnail: {
      type: String,
      default: '',
    },
    summary: {
      type: String,
      required: true,
    },
    keyPoints: {
      type: [String],
      default: [],
    },
    duration: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'en',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Summary', SummarySchema);
