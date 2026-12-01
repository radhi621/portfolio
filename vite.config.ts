import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The lazily loaded 3D scene is mostly three.js (~1.2 MB, ~320 kB gzipped)
    // and can't usefully be split further; the first download stays small.
    chunkSizeWarningLimit: 1300,
  },
})
