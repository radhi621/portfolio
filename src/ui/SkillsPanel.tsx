import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { categoryColor, skillCategories as categories } from '../data/skillColors'
import { useStore } from '../store'

// Shown while the camera is on the RAM. Lists every skill (so it also works
// without clicking the sticks) and details the selected one.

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
  const focused = useStore((s) => s.focus === 'memory' && s.tourStep === null)
  const selectedName = useStore((s) => s.selectedSkill)
  const selectSkill = useStore((s) => s.selectSkill)
  const landscape = useLandscape()
  if (!focused) return null

  const selected = profile.skills.find((s) => s.name === selectedName)

  return (
    <div
      className={`term-panel absolute flex flex-col gap-4 overflow-y-auto p-5 ${
        landscape
          ? 'top-1/2 right-6 max-h-[80vh] w-[min(400px,38vw)] -translate-y-1/2'
          : 'inset-x-3 bottom-3 max-h-[30vh]'
      }`}
    >
      <div>
        <h2 className="term-bright term-glow text-xl font-bold">C:\SKILLS&gt;</h2>
        <p className="term-dim text-sm">Click a RAM stick to pull it out, then a chip for details.</p>
      </div>

      {selected && (
        <div className="border-2 border-[#2f9c5c] p-4" style={{ borderLeft: `6px solid ${categoryColor(selected.category)}` }}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="term-bright text-lg font-bold">{selected.name}</h3>
            <span className="term-dim text-xs tracking-wider uppercase">{selected.category}</span>
          </div>
          {/* Level as blocks, like a progress bar on an old screen */}
          <div className="mt-2 flex items-center gap-1" aria-label={`Level ${selected.level} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="h-3 flex-1 border border-[#2f9c5c]"
                style={{ background: n <= selected.level ? categoryColor(selected.category) : 'transparent' }}
              />
            ))}
            <span className="term-dim ml-2 text-xs">{selected.level}/5</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{selected.note}</p>
        </div>
      )}

      {categories.map((category) => (
        <div key={category}>
          <div className="term-dim mb-2 flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
            <span className="h-2.5 w-2.5" style={{ background: categoryColor(category) }} />
            {category}
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills
              .filter((s) => s.category === category)
              .map((s) => (
                <button
                  key={s.name}
                  onClick={() => selectSkill(s.name === selectedName ? null : s.name)}
                  className={`term-btn px-3 py-1 text-sm ${s.name === selectedName ? 'term-btn-active' : ''}`}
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
