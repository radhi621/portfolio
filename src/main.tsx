import { createRoot } from 'react-dom/client'
// Fonts are served from this site, not Google Fonts, so visitors' IPs aren't sent to a third party.
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-600.css'
import './index.css'
import App from './App.tsx'

// No <StrictMode>: its double-mount in dev breaks drei's <Html> portals with
// React 19 ("Attempted to synchronously unmount a root while React was
// already rendering"), leaving the overlays empty.
createRoot(document.getElementById('root')!).render(<App />)
