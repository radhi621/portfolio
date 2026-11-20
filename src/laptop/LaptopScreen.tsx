import type { ReactNode } from 'react'
import { useStore, type LaptopPage } from '../store'
import { profile } from '../data/profile'
import { HomePage } from './pages/HomePage'
import { CVPage } from './pages/CVPage'
import { GitHubPage } from './pages/GitHubPage'
import { LinksPage } from './pages/LinksPage'

// A tiny fake "browser" rendered as real HTML on the laptop screen.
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
    <div className="flex h-full w-full flex-col overflow-hidden bg-white font-sans text-slate-900 select-text">
      {/* Tab strip */}
      <div className="flex items-end gap-1 bg-slate-200 px-3 pt-2">
        <div className="mr-3 mb-2.5 flex gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-red-400" />
          <span className="h-3.5 w-3.5 rounded-full bg-yellow-400" />
          <span className="h-3.5 w-3.5 rounded-full bg-green-400" />
        </div>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            className={`flex cursor-pointer items-center gap-2 rounded-t-lg px-5 py-2.5 text-lg transition-colors ${
              page === tab.id ? 'bg-white font-semibold' : 'text-slate-600 hover:bg-slate-300'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
      {/* Address bar */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
        <span className="text-slate-400">←  →  ⟳</span>
        <div className="flex-1 rounded-full bg-slate-100 px-4 py-1.5 font-mono text-base text-slate-600">
          {URLS[page]}
        </div>
      </div>
      {/* Page */}
      <div className="laptop-scroll flex-1 overflow-y-auto">{pages[page]}</div>
    </div>
  )
}

function LockScreen() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white">
      <div className="text-[110px] font-light tracking-tight">{profile.name}</div>
      <div className="text-4xl opacity-80">{profile.role}</div>
      <div className="mt-10 rounded-full bg-white/20 px-8 py-3 text-3xl">Click to open</div>
    </div>
  )
}
