import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [username, setUsername] = useState('');
  const [profiles, setProfiles] = useState([]);
  const [isListening, setIsListening] = useState(false);
  // Study Log State
  const [logs, setLogs] = useState([]);
  const [logForm, setLogForm] = useState({ problemId: '', code: '', youtubeLink: '', searchQueries: '' });
  const [isUpdatingAll, setIsUpdatingAll] = useState(false); // Add this line
  useEffect(() => {
    fetchProfiles();
    fetchLogs();
  }, []);
  const [filterDate, setFilterDate] = useState(''); // Add this line
  const fetchProfiles = async () => {
    try {
      const res = await axios.get('/api/profiles')
      setProfiles(res.data);
    } catch (error) { console.error('Error loading profiles'); }
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get('/api/studylogs');
      setLogs(res.data);
    } catch (error) { console.error('Error loading logs'); }
  };

  const handleAddUser = async () => {
    if (!username) return;
    try {
      await axios.post(`/api/profiles/${username}`);
      setUsername('');
      fetchProfiles();
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      alert(`Backend Error: ${errorMsg}`);
      console.error(error);
    }
  };

  const handleSaveLog = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/studylogs', logForm);
      setLogForm({ problemId: '', code: '', youtubeLink: '', searchQueries: '' });
      fetchLogs();
    } catch (error) { alert('Error saving log'); }
  };
  const handleUpdateAllActivities = async () => {
    setIsUpdatingAll(true);
    try {
      // Loop through all profiles and trigger the LeetCode fetch route
      for (const profile of profiles) {
        await axios.post(`/api/profiles/${profile.username}`);
      }
      await fetchProfiles(); // Refresh the UI with the newly saved database data
    } catch (error) {
      console.error('Error updating activities');
    }
    setIsUpdatingAll(false);
  };
  const handleLeetIt = async () => {
    setIsListening(true);
    console.log("🟢 Started listening... capturing baseline tabs.");

    try {
      // 1. Capture the baseline history
      const getKeys = (data) => {
        const dailyRecords = data.daily_records || {};
        const dates = Object.keys(dailyRecords);
        const latestDate = dates[dates.length - 1];
        const dailyKeys = latestDate ? Object.keys(dailyRecords[latestDate]) : [];
        const windowKeys = Object.keys(data.window_time || {});
        // Use a Set to remove any duplicate tab names
        return [...new Set([...dailyKeys, ...windowKeys])];
      };

      const initialRes = await axios.get('/api/productivity')
      const initialKeys = getKeys(initialRes.data);
      console.log(`📊 Baseline captured: ${initialKeys.length} tabs currently exist in history.`);

      // 2. Poll every 5 seconds for new activity
      const interval = setInterval(async () => {
        try {
          console.log("🔄 Checking API for updates...");
          const res = await axios.get('/api/productivity');
          const currentKeys = getKeys(res.data);

          // Identify only the tabs that were NOT in the baseline
          const newKeys = currentKeys.filter(key => !initialKeys.includes(key));

          // Print what is happening so you can see it in F12
          if (newKeys.length > 0) {
            console.log("✨ NEW tabs detected since clicking button:", newKeys);
          } else {
            console.log("⏳ No new tabs detected yet. Make sure you are opening NEW pages.");
          }

          const leetcodeProblem = newKeys.find(key => key.toLowerCase().includes("leetcode"));
          const youtubeRef = newKeys.find(key => key.toLowerCase().includes("youtube"));
          const googleSearch = newKeys.find(key => key.toLowerCase().includes("google search"));

          // 3. Auto-fill if LeetCode is found
          if (leetcodeProblem) {
            console.log("🎯 Match found! Auto-filling form with:", leetcodeProblem);

            setLogForm(prevForm => ({
              ...prevForm,
              problemId: leetcodeProblem.split('-')[0].trim(),
              youtubeLink: youtubeRef ? youtubeRef.split('-')[0].trim() : '',
              searchQueries: googleSearch ? googleSearch.split('-')[0].trim() : ''
            }));

            setIsListening(false);
            clearInterval(interval);
            console.log("🛑 Stopped listening. Ready to save log.");
          }
        } catch (error) {
          console.error("Polling error:", error);
          setIsListening(false);
          clearInterval(interval);
        }
      }, 5000);

    } catch (error) {
      console.error("Initial fetch error:", error);
      setIsListening(false);
    }
  };
  // Flatten, filter, and group submissions by date (MUST BE ABOVE RETURN)
  const groupedSubmissions = {};
  profiles.forEach(profile => {
    profile.recentSubmissions?.forEach(sub => {
      const dateObj = new Date(sub.timestamp * 1000);
      const localDateStr = dateObj.toLocaleDateString();
      const isoDate = dateObj.toISOString().split('T')[0];

      if (filterDate && filterDate !== isoDate) return;
      if (!filterDate && (Date.now() - dateObj.getTime()) > (48 * 60 * 60 * 1000)) return;

      if (!groupedSubmissions[localDateStr]) groupedSubmissions[localDateStr] = [];
      groupedSubmissions[localDateStr].push({ ...sub, profile });
    });
  });

  const sortedDates = Object.keys(groupedSubmissions).sort((a, b) => new Date(b) - new Date(a));
  return (
    <div style={{ padding: '20px', display: 'flex', gap: '20px', fontFamily: 'system-ui' }}>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '40px' }}>

        {/* Tracker Section */}
        <div>
          <h2>Friends Leaderboard</h2>
          <input
            type="text" placeholder="Enter LeetCode username" value={username}
            onChange={(e) => setUsername(e.target.value)} style={{ padding: '8px', marginRight: '10px' }}
          />
          <button onClick={handleAddUser} style={{ padding: '8px 16px' }}>Track / Update User</button>

          <div style={{ marginTop: '20px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            {profiles.map(profile => (
              <div key={profile.username} style={{ border: '1px solid #ccc', padding: '15px', width: '250px' }}>
                <h3>{profile.realName || profile.username}</h3>
                <p><strong>Easy:</strong> {profile.stats.find(s => s.difficulty === 'Easy')?.count || 0}</p>
                <p><strong>Medium:</strong> {profile.stats.find(s => s.difficulty === 'Medium')?.count || 0}</p>
                <p><strong>Hard:</strong> {profile.stats.find(s => s.difficulty === 'Hard')?.count || 0}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Personal Study Log Section */}
        <div>
          <h2>My Study Log</h2>
          <form onSubmit={handleSaveLog} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '500px' }}>
            <input type="text" placeholder="Problem ID or Title" required value={logForm.problemId} onChange={e => setLogForm({ ...logForm, problemId: e.target.value })} style={{ padding: '8px' }} />
            <textarea placeholder="Paste your code here..." value={logForm.code} onChange={e => setLogForm({ ...logForm, code: e.target.value })} style={{ padding: '8px', minHeight: '100px' }} />
            <input type="text" placeholder="YouTube Reference Link" value={logForm.youtubeLink} onChange={e => setLogForm({ ...logForm, youtubeLink: e.target.value })} style={{ padding: '8px' }} />
            <input type="text" placeholder="Google Searches (e.g., 'how to reverse linked list js')" value={logForm.searchQueries} onChange={e => setLogForm({ ...logForm, searchQueries: e.target.value })} style={{ padding: '8px' }} />
            <button type="submit" style={{ padding: '10px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>Save Log</button>

          </form>
          <button
            onClick={handleLeetIt}
            disabled={isListening}
            style={{ padding: '8px 16px', marginLeft: '10px', background: isListening ? '#f0ad4e' : '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}
          >
            {isListening ? 'Listening... (Go Browse)' : 'Leet It'}
          </button>


          {/* Display Logs */}
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {logs.map((log, index) => (
              <div key={index} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '5px', background: '#fcfcfc' }}>
                <h4>{log.problemId} <span style={{ fontSize: '0.8em', color: 'gray', fontWeight: 'normal' }}>({new Date(log.solvedAt).toLocaleDateString()})</span></h4>
                {log.youtubeLink && <p><strong>Ref:</strong> <a href={log.youtubeLink} target="_blank" rel="noreferrer">Video</a></p>}
                {log.searchQueries && <p><strong>Searches:</strong> {log.searchQueries}</p>}
                {log.code && <pre style={{ background: '#eee', padding: '10px', overflowX: 'auto' }}>{log.code}</pre>}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Floating Recent Activity Sidebar */}
      <div style={{ width: '350px', height: '100vh', overflowY: 'auto', borderLeft: '2px solid #eee', paddingLeft: '20px', position: 'sticky', top: 0 }}>

        {/* Header with Update Button & Date Picker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px', marginTop: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Recent Activity</h3>
            <button
              onClick={handleUpdateAllActivities}
              disabled={isUpdatingAll}
              style={{ padding: '6px 12px', background: isUpdatingAll ? '#ccc' : '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              {isUpdatingAll ? 'Updating...' : '🔄 Update All'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <label style={{ fontSize: '0.9em', fontWeight: 'bold' }}>Filter Date:</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            {filterDate && (
              <button onClick={() => setFilterDate('')} style={{ padding: '4px 8px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Activity List Grouped By Date */}
        {sortedDates.length === 0 ? (
          <p style={{ color: 'gray' }}>No activity found for this timeframe.</p>
        ) : (
          sortedDates.map(dateLabel => (
            <div key={dateLabel}>
              <div style={{ background: '#333', color: 'white', padding: '5px 10px', borderRadius: '4px', marginBottom: '10px', fontWeight: 'bold' }}>
                {dateLabel}
              </div>

              {groupedSubmissions[dateLabel]
                .sort((a, b) => b.timestamp - a.timestamp)
                .map((sub, index) => {
                  const subDate = new Date(sub.timestamp * 1000);
                  const isVeryNew = (Date.now() - subDate.getTime()) < (3 * 60 * 60 * 1000);

                  return (
                    <div key={`${sub.profile.username}-${index}`} style={{
                      marginBottom: '15px',
                      padding: '10px',
                      background: isVeryNew && !filterDate ? '#d4edda' : '#f9f9f9',
                      border: isVeryNew && !filterDate ? '1px solid #c3e6cb' : '1px solid transparent',
                      borderRadius: '5px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <strong style={{ color: '#007bff' }}>{sub.profile.realName || sub.profile.username}</strong>
                        <a href={`https://leetcode.com/u/${sub.profile.username}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', fontSize: '1.1em' }} title="View Profile">
                          🔗
                        </a>
                        <span>solved:</span>
                      </div>

                      <a href={`https://leetcode.com/problems/${sub.titleSlug}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: isVeryNew && !filterDate ? '#155724' : 'black', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
                        {sub.title}
                      </a>

                      <span style={{ fontSize: '0.85em', fontWeight: 'bold', color: sub.statusDisplay === 'Accepted' ? '#28a745' : '#dc3545' }}>
                        {sub.statusDisplay}
                      </span>

                      <a href={`https://leetcode.com/problems/${sub.titleSlug}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.75em', color: '#0056b3', wordBreak: 'break-all', display: 'block', marginTop: '2px' }}>
                        https://leetcode.com/problems/{sub.titleSlug}
                      </a>

                      <div style={{ fontSize: '0.8em', color: 'gray', marginTop: '5px' }}>
                        {subDate.toLocaleTimeString()}
                      </div>
                    </div>
                  );
                })}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;