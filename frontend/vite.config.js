import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1000,
    cssMinify: false,
  },
  server: {
    // Bind to IPv4 so http://localhost:5173 resolves correctly on Windows
    host: '127.0.0.1',
    port: 5173,
    // Dev server: allow cross-origin requests from tools/tests
    cors: true,
    // Proxy Laravel-backed paths to the local PHP server so the SPA can
    // reach Laravel routes without CORS issues during development.
    proxy: {
      // Laravel API and authenticated routes
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      '/login': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      '/dashboard': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      '/webpush': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
    headers: {
      'X-Content-Type-Options':    'nosniff',
      'X-Frame-Options':           'SAMEORIGIN',
      'Referrer-Policy':           'strict-origin-when-cross-origin',
    },
  },
})
