

import { useState } from 'react';
import axios from 'axios';

function App() {
  const [username, setUsername] = useState('');
  const [stats, setStats] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/leetcode/${username}`);
      setStats(res.data);
    } catch (error) {
      alert('Error fetching stats or user not found');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui' }}>
      <h2>LeetCode Tracker Dashboard</h2>

      <input
        type="text"
        placeholder="Enter LeetCode username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ padding: '8px', marginRight: '10px' }}
      />
      <button onClick={fetchStats} style={{ padding: '8px 16px' }}>Fetch Stats</button>

      {stats && (
        <div style={{ marginTop: '20px', border: '1px solid #ccc', padding: '15px', width: '300px' }}>
          <h3>{stats.profile.realName || stats.username}</h3>
          <p><strong>Easy:</strong> {stats.submitStats.acSubmissionNum.find(s => s.difficulty === 'Easy')?.count || 0}</p>
          <p><strong>Medium:</strong> {stats.submitStats.acSubmissionNum.find(s => s.difficulty === 'Medium')?.count || 0}</p>
          <p><strong>Hard:</strong> {stats.submitStats.acSubmissionNum.find(s => s.difficulty === 'Hard')?.count || 0}</p>
        </div>
      )}
    </div>
  );
}

export default App;