import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import { profile } from '../data/profile'
import { robotHintRef } from './anchors'

export function HUD() {
  const focus = useStore((s) => s.focus)
  const goOverview = useStore((s) => s.goOverview)

  // Esc always returns to the overview.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') goOverview()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goOverview])

  return (
    <>
      <div
        className={`pointer-events-none absolute top-0 left-0 p-4 transition-opacity duration-500 sm:p-6 ${
          focus === 'overview' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="text-lg font-bold text-white sm:text-xl">{profile.name}</div>
        <div className="text-sm text-slate-400">{profile.role}</div>
      </div>

      {focus !== 'overview' && (
        <button
          onClick={goOverview}
          className="absolute top-4 right-4 cursor-pointer rounded-full border border-white/15 bg-slate-900/80 px-5 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-slate-800 sm:top-6 sm:right-6"
        >
          ← Back <span className="ml-1 hidden text-slate-400 sm:inline">Esc</span>
        </button>
      )}

      <HoverTooltip />
      <RobotHint />
    </>
  )
}

/** First-visit bubble above the robot (positioned by the scene's ScreenAnchor). */
function RobotHint() {
  const show = useStore((s) => !s.hasMetRobot && s.focus === 'overview')
  return (
    <div ref={robotHintRef} className="pointer-events-none fixed top-0 left-0" style={{ visibility: 'hidden' }}>
      {show && (
        <div className="animate-bounce rounded-full bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap text-slate-900 shadow-lg">
          Click me to say hi 👋
        </div>
      )}
    </div>
  )
}

/** Small label that follows the cursor while hovering a clickable object. */
function HoverTooltip() {
  const hovered = useStore((s) => s.hovered)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (ref.current) ref.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={ref} className="pointer-events-none fixed top-0 left-0 z-20">
      {hovered && (
        <div className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-slate-900 shadow-lg">
          {hovered}
        </div>
      )}
    </div>
  )
}
