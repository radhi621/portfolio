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
      className={`ui-panel absolute flex flex-col gap-5 overflow-y-auto p-5 ${
        landscape
          ? 'top-1/2 right-6 max-h-[80vh] w-[min(400px,38vw)] -translate-y-1/2'
          : 'inset-x-3 bottom-3 max-h-[30vh]'
      }`}
    >
      <div>
        <div className="ui-kicker">The RAM</div>
        <h2 className="ui-strong mt-0.5 text-xl font-semibold">Skills</h2>
        <p className="ui-muted mt-1 text-sm">Click a stick to pull it out, then a chip for details.</p>
      </div>

      {selected && (
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-4 pl-5">
          <span className="absolute inset-y-0 left-0 w-1" style={{ background: categoryColor(selected.category) }} />
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="ui-strong text-lg font-semibold">{selected.name}</h3>
            <span className="ui-kicker">{selected.category}</span>
          </div>
          {/* Level as five segments */}
          <div className="mt-3 flex items-center gap-1" aria-label={`Level ${selected.level} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="h-1.5 flex-1 rounded-full"
                style={{ background: n <= selected.level ? categoryColor(selected.category) : 'rgb(255 255 255 / 0.1)' }}
              />
            ))}
            <span className="ui-muted ml-2 text-xs tabular-nums">{selected.level}/5</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-gray-300">{selected.note}</p>
        </div>
      )}

      {categories.map((category) => (
        <div key={category}>
          <div className="ui-kicker mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: categoryColor(category) }} />
            {category}
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills
              .filter((s) => s.category === category)
              .map((s) => (
                <button
                  key={s.name}
                  onClick={() => selectSkill(s.name === selectedName ? null : s.name)}
                  className={`ui-btn rounded-full px-3 py-1 text-sm ${s.name === selectedName ? 'ui-btn-active' : ''}`}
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
