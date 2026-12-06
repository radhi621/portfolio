import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import type { ProfileData } from './src/data/profileTypes.ts'

// Your real data lives in src/data/profile.local.ts, which git ignores so it
// never reaches GitHub. When it's missing (a fresh clone), the placeholders in
// profile.example.ts are used instead. tsconfig.app.json mirrors this choice.
const LOCAL_PROFILE = fileURLToPath(new URL('./src/data/profile.local.ts', import.meta.url))
const EXAMPLE_PROFILE = fileURLToPath(new URL('./src/data/profile.example.ts', import.meta.url))
const PROFILE_FILE = existsSync(LOCAL_PROFILE) ? LOCAL_PROFILE : EXAMPLE_PROFILE
const { profile } = (await import(pathToFileURL(PROFILE_FILE).href)) as { profile: ProfileData }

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
  resolve: {
    alias: { '#profile': PROFILE_FILE },
  },
  build: {
    // The lazily loaded 3D scene is mostly three.js (~1.2 MB, ~320 kB gzipped)
    // and can't usefully be split further; the first download stays small.
    chunkSizeWarningLimit: 1300,
  },
})
