const mongoose = require('mongoose');

const studyLogSchema = new mongoose.Schema({
  problemId: { type: String, required: true },
  code: { type: String },
  youtubeLink: { type: String },
  searchQueries: { type: String },
  solvedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('studylog', studyLogSchema);