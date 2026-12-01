import type { ReactNode } from 'react'
import { useStore, type LaptopPage } from '../store'
import { profile } from '../data/profile'
import { HomePage } from './pages/HomePage'
import { CVPage } from './pages/CVPage'
import { GitHubPage } from './pages/GitHubPage'
import { LinksPage } from './pages/LinksPage'

// A tiny fake retro browser rendered as real HTML on the computer's screen.
// Rendered at 1280x800 CSS px and scaled into the 3D screen.

const TABS: { id: LaptopPage; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'cv', label: 'CV', icon: '📄' },
  { id: 'github', label: 'GitHub', icon: '🐙' },
  { id: 'links', label: 'Links', icon: '🔗' },
]

const URLS: Record<LaptopPage, string> = {
  home: 'portfolio://home',
  cv: 'portfolio://cv',
  github: `github.com/${profile.githubUsername}`,
  links: 'portfolio://links',
}

export function LaptopScreen({ interactive }: { interactive: boolean }) {
  const page = useStore((s) => s.laptopPage)
  const setPage = useStore((s) => s.setLaptopPage)

  if (!interactive) return <LockScreen />

  const pages: Record<LaptopPage, ReactNode> = {
    home: <HomePage />,
    cv: <CVPage />,
    github: <GitHubPage />,
    links: <LinksPage />,
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#d8cdb2] font-sans text-slate-900 select-text">
      {/* Title bar */}
      <div className="flex items-center justify-between bg-[#14543a] px-4 py-1.5 font-mono text-lg font-bold text-[#d7ffe6]">
        <span>{profile.name.toUpperCase()} — PORTFOLIO.EXE</span>
        <span aria-hidden>_ □ ×</span>
      </div>
      {/* Tabs */}
      <div className="flex items-end gap-1.5 px-3 pt-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            className={`flex cursor-pointer items-center gap-2 border-2 border-b-0 border-[#5c5545] px-5 py-2 font-mono text-lg ${
              page === tab.id ? 'bg-[#faf6ea] font-bold' : 'bg-[#c6ba9a] hover:bg-[#e6dcc3]'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
      {/* Address bar */}
      <div className="flex items-center gap-3 border-y-2 border-[#5c5545] px-4 py-2">
        <span className="font-mono text-[#5c5545]">Address:</span>
        <div className="flex-1 border-2 border-[#5c5545] bg-[#fffdf5] px-3 py-1 font-mono text-base text-slate-700">
          {URLS[page]}
        </div>
      </div>
      {/* Page */}
      <div className="laptop-scroll flex-1 overflow-y-auto bg-[#faf6ea]">{pages[page]}</div>
    </div>
  )
}

/** Shown while nobody is using the computer: a green terminal. */
function LockScreen() {
  return (
    <div className="crt relative flex h-full w-full flex-col justify-center bg-[#06140c] px-20 font-mono text-[#6dff9e]">
      <div className="text-4xl opacity-70">C:\&gt; whoami</div>
      <div className="mt-6 text-[96px] leading-tight font-bold">{profile.name}</div>
      <div className="mt-2 text-5xl">{profile.role}</div>
      <div className="mt-14 text-4xl">&gt; click to open_</div>
    </div>
  )
}
