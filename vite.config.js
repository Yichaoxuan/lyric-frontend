import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  define: {
    // 禁用 Vue DevTools 以避免连接错误
    '__VUE_PROD_DEVTOOLS__': false,
    '__VUE_OPTIONS_API__': true
  },
  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: false,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate'
    },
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
      },
      '/file': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
