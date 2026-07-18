import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Exposes to local Wi-Fi
    port: 5173,
    proxy: {
      // 1. Route the Productivity Tracker explicitly to Python (8080)
      '/api/productivity': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      },
      // 2. Route all other /api calls (profiles, studylogs) to Node (5000)
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      }
    }
  }
})