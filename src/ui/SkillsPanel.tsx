import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { categoryColor, skillCategories as categories } from '../data/skillColors'
import { useStore } from '../store'

// Shown while the camera is on the memory rack. Lists every skill (so it also
// works without clicking tiny RAM sticks) and details the selected one.

function useLandscape() {
  const [landscape, setLandscape] = useState(() => window.innerWidth >= window.innerHeight)
  useEffect(() => {
    const onResize = () => setLandscape(window.innerWidth >= window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return landscape
}

export function SkillsPanel() {
  // Hidden during the tour, which has its own narration panel.
  const focused = useStore((s) => s.focus === 'bookshelf' && s.tourStep === null)
  const selectedName = useStore((s) => s.selectedSkill)
  const selectSkill = useStore((s) => s.selectSkill)
  const landscape = useLandscape()
  if (!focused) return null

  const selected = profile.skills.find((s) => s.name === selectedName)

  return (
    <div
      className={`absolute flex flex-col gap-4 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/85 p-5 shadow-2xl backdrop-blur-md ${
        landscape
          ? 'top-1/2 right-6 max-h-[80vh] w-[min(400px,38vw)] -translate-y-1/2'
          : 'inset-x-3 bottom-3 max-h-[30vh]'
      }`}
    >
      <div>
        <h2 className="text-xl font-bold text-white">💾 Skills</h2>
        <p className="text-sm text-slate-400">Click a RAM stick to pull it out.</p>
      </div>

      {selected && (
        <div className="rounded-xl bg-white/5 p-4" style={{ borderLeft: `4px solid ${categoryColor(selected.category)}` }}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-lg font-semibold text-white">{selected.name}</h3>
            <span className="text-xs tracking-wider text-slate-400 uppercase">{selected.category}</span>
          </div>
          <div className="mt-2 flex gap-1" aria-label={`Level ${selected.level} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="h-2 flex-1 rounded-full"
                style={{ background: n <= selected.level ? categoryColor(selected.category) : 'rgb(255 255 255 / 0.12)' }}
              />
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{selected.note}</p>
        </div>
      )}

      {categories.map((category) => (
        <div key={category}>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: categoryColor(category) }} />
            {category}
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills
              .filter((s) => s.category === category)
              .map((s) => (
                <button
                  key={s.name}
                  onClick={() => selectSkill(s.name === selectedName ? null : s.name)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    s.name === selectedName ? 'bg-white text-slate-900' : 'bg-white/10 text-slate-100 hover:bg-white/20'
                  }`}
                >
                  {s.name}
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}
