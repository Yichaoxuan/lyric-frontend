import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: false,
    proxy: {
      '/settings': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/messages': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/diary': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/tag': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/weather': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
