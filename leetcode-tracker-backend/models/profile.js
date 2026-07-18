const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    realName: { type: String },
    stats: { type: Array },
    recentSubmissions: { type: Array },
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('profile', profileSchema);