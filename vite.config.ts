import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { profile } from './src/data/profile.ts'

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Puts your name and role in the page title (browser tab, bookmarks, search results). */
function profileTitle(): Plugin {
  return {
    name: 'profile-title',
    transformIndexHtml: (html) =>
      html.replace(/<title>.*<\/title>/, `<title>${escapeHtml(`${profile.name} — ${profile.role}`)}</title>`),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), profileTitle()],
  build: {
    // The lazily loaded 3D scene is mostly three.js (~1.2 MB, ~320 kB gzipped)
    // and can't usefully be split further; the first download stays small.
    chunkSizeWarningLimit: 1300,
  },
})
