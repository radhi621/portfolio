import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// No <StrictMode>: its double-mount in dev breaks drei's <Html> portals with
// React 19 ("Attempted to synchronously unmount a root while React was
// already rendering"), leaving the overlays empty.
createRoot(document.getElementById('root')!).render(<App />)
