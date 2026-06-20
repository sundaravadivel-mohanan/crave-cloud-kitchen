import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev server proxies /api → backend so the browser hits a single origin
// (no CORS needed locally). In Docker, nginx performs the same proxy.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
