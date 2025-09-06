import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    // 使用 localhost 以保持与原本数据同一浏览器源（避免 127.0.0.1 与 localhost 的本地存储隔离）
    host: 'localhost',
    open: true,
    watch: {
      ignored: [
        path.resolve('/Users/xiaohuiaa/Library/Containers'),
        '**/node_modules/**',
        '**/.git/**',
      ]
    }
  }
})
