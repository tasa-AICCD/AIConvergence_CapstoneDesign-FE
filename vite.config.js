import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const { AI_API_UPSTREAM } = loadEnv(mode, process.cwd(), 'AI_')
  const proxy = {
    '/api': { target: AI_API_UPSTREAM || 'http://127.0.0.1:8770', changeOrigin: true },
  }

  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
