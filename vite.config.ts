import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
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