const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const app = express();


const Profile = require('./models/profile');
const StudyLog = require('./models/studylog');
// Middleware
app.use(cors({
    origin: '*', // Change to 'http://192.168.x.x:5173' if you want to restrict access
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
})); app.use(express.json());
// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/leetcode_tracker')
    .then(() => console.log('MongoDB Connected successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// Test Route
app.get('/', (req, res) => {
    res.send('LeetCode Tracker API is running.');
});
// Fetch LeetCode Stats
// Fetch LeetCode Stats
// Fetch from LeetCode AND Save to Database
app.post('/api/profiles/:username', async (req, res) => {
    const { username } = req.params;

    const query = `
    query {
      matchedUser(username: "${username}") {
        username
        profile { realName }
        submitStats: submitStatsGlobal {
          acSubmissionNum { difficulty count }
        }
      }
      recentSubmissionList(username: "${username}", limit: 15) {
        title
        titleSlug
        timestamp
        statusDisplay
      }
    }
  `;

    try {
        const response = await axios.post('https://leetcode.com/graphql', { query });
        const data = response.data.data;

        const profileData = {
            username: data.matchedUser.username,
            realName: data.matchedUser.profile.realName,
            stats: data.matchedUser.submitStats.acSubmissionNum,
            recentSubmissions: data.recentSubmissionList,
            lastUpdated: Date.now()
        };

        const savedProfile = await Profile.findOneAndUpdate(
            { username },
            profileData,
            { returnDocument: 'after', upsert: true }
        );
        res.json(savedProfile);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch or save LeetCode data' });
    }
});
// Add a friend to the tracking list
app.post('/api/profiles', async (req, res) => {
    try {
        const newProfile = new Profile({ username: req.body.username });
        await newProfile.save();
        res.status(201).json(newProfile);
    } catch (error) {
        res.status(500).json({ error: 'Error saving profile' });
    }
});

// Get all tracked friends
app.get('/api/profiles', async (req, res) => {
    try {
        const profiles = await Profile.find();
        res.json(profiles);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching profiles' });
    }
});
// Save a Personal Study Log
app.post('/api/studylogs', async (req, res) => {
    try {
        const newLog = new StudyLog(req.body);
        await newLog.save();
        res.status(201).json(newLog);
    } catch (error) {
        res.status(500).json({ error: 'Error saving study log' });
    }
});

// Get all Personal Study Logs
app.get('/api/studylogs', async (req, res) => {
    try {
        const logs = await StudyLog.find().sort({ solvedAt: -1 });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching logs' });
    }
});
// Start Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});