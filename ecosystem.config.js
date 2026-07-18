module.exports = {
    apps: [
        {
            name: "leet-backend",
            script: "./index.js",
            cwd: "C:/Users/Admin/Desktop/hmm/leetcode_tracker/leetcode-tracker-backend",
            env: {
                NODE_ENV: "production",
                PORT: 5000
            }
        },
        {
            name: "leet-frontend",
            script: "./node_modules/vite/bin/vite.js",
            args: "dev --host 0.0.0.0",
            cwd: "C:/Users/Admin/Desktop/hmm/leetcode_tracker/frontend", // Update this last folder if you named it just 'frontend'
            env: {
                NODE_ENV: "development",
                PORT: 5174
            }
        }
    ]
};