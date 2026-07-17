const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const app = express();


const Profile = require('./models/profile');
const StudyLog = require('./models/studylog');
// Middleware
app.use(cors());
app.use(express.json());
// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/LEETCODE_TRACKER/leetcode-tracker-backend')
    .then(() => console.log('MongoDB Connected successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// Test Route
app.get('/', (req, res) => {
    res.send('LeetCode Tracker API is running.');
});
// Fetch LeetCode Stats
// Fetch LeetCode Stats
app.get('/api/leetcode/:username', async (req, res) => {
    const { username } = req.params;
    const query = `
    query {
      matchedUser(username: "${username}") {
        username
        profile {
          realName
        }
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
    }
  `;

    try {
        const response = await axios.post('https://leetcode.com/graphql', { query });
        res.json(response.data.data.matchedUser);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch from LeetCode' });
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

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});