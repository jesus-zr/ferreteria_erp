import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/recharts/')) return 'charts-vendor'
          if (
            /\/node_modules\/(@tanstack\/react-query|axios|zod|zustand)\//.test(
              id,
            )
          ) {
            return 'data-vendor'
          }
          if (
            /\/node_modules\/(react|react-dom|react-router|react-router-dom)\//.test(
              id,
            )
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
