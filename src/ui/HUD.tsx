import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import { profile } from '../data/profile'
import { catBubbleRef, doorHintRef, robotHintRef } from './anchors'

const CAT_BUBBLE_MS = 5000
const PILL =
  'cursor-pointer rounded-full border border-white/15 bg-slate-900/80 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-slate-800'

export function HUD() {
  const focus = useStore((s) => s.focus)
  const goOverview = useStore((s) => s.goOverview)
  const openQuickView = useStore((s) => s.openQuickView)
  const startTour = useStore((s) => s.startTour)
  const touring = useStore((s) => s.tourStep !== null)
  const place = useStore((s) => s.place)
  const busy = useStore((s) => s.entering || s.fading)
  const enterHouse = useStore((s) => s.enterHouse)
  const leaveHouse = useStore((s) => s.leaveHouse)
  const overview = focus === 'overview' && !busy

  // Esc closes the top-most layer: Quick View, then a card, then the tour or any zoom.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const s = useStore.getState()
      if (s.quickView) s.closeQuickView()
      else if (s.infoCard) s.setInfoCard(null)
      else if (s.tourStep !== null) s.endTour()
      else s.goOverview()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <div
        className={`pointer-events-none absolute top-0 left-0 p-4 transition-opacity duration-500 sm:p-6 ${
          overview ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Shadow keeps the label readable on a bright daytime sky */}
        <div style={{ textShadow: '0 1px 6px rgb(0 0 0 / 0.45)' }}>
          <div className="text-lg font-bold text-white sm:text-xl">{profile.name}</div>
          <div className="text-sm text-white/75">{profile.role}</div>
        </div>
      </div>

      {/* The tour panel has its own Skip button */}
      {focus !== 'overview' && !touring && (
        <button
          onClick={goOverview}
          className="absolute top-4 right-4 cursor-pointer rounded-full border border-white/15 bg-slate-900/80 px-5 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-slate-800 sm:top-6 sm:right-6"
        >
          ← Back <span className="ml-1 hidden text-slate-400 sm:inline">Esc</span>
        </button>
      )}

      {overview && (
        <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
          {/* Icon-only on phones so the buttons don't collide with the name label */}
          {place === 'outside' ? (
            // Same as clicking the floppy door (also reachable by keyboard).
            <button onClick={enterHouse} className={PILL} title="Go into the room" aria-label="Go inside">
              🚪<span className="ml-1.5 hidden sm:inline">Go inside</span>
            </button>
          ) : (
            <>
              <button onClick={leaveHouse} className={PILL} title="Back to the house" aria-label="Go outside">
                🏠<span className="ml-1.5 hidden sm:inline">Outside</span>
              </button>
              <button onClick={startTour} className={PILL} title="Let Bolt show you around" aria-label="Guided tour">
                🧭<span className="ml-1.5 hidden sm:inline">Tour</span>
              </button>
            </>
          )}
          {/* Shortcut to the plain 2D page (same as walking through the door) */}
          <button onClick={openQuickView} className={PILL} title="Everything on one plain page" aria-label="Quick view">
            ⚡<span className="ml-1.5 hidden sm:inline">Quick view</span>
          </button>
        </div>
      )}

      <HoverTooltip />
      <DoorHint />
      <RobotHint />
      <CatBubble />
    </>
  )
}

/** First-visit bubble above the robot (positioned by the scene's ScreenAnchor). */
function RobotHint() {
  const show = useStore((s) => !s.hasMetRobot && s.focus === 'overview' && s.place === 'inside' && !s.fading)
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

/** Bubble above the floppy door outside (positioned by the scene's ScreenAnchor). */
function DoorHint() {
  const show = useStore((s) => s.place === 'outside' && !s.entering && !s.fading && !s.quickView)
  return (
    <div ref={doorHintRef} className="pointer-events-none fixed top-0 left-0" style={{ visibility: 'hidden' }}>
      {show && (
        <div className="animate-bounce rounded-full bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap text-slate-900 shadow-lg">
          Click the floppy to come in 💾
        </div>
      )}
    </div>
  )
}

/** Speech bubble above the cat with a fun fact; disappears after a few seconds. */
function CatBubble() {
  const fact = useStore((s) => (s.catFact === null ? null : profile.funFacts[s.catFact]))
  const pets = useStore((s) => s.catPets)
  const hide = useStore((s) => s.hideCatFact)

  // Each pet restarts the timer.
  useEffect(() => {
    if (pets === 0) return
    const id = setTimeout(hide, CAT_BUBBLE_MS)
    return () => clearTimeout(id)
  }, [pets, hide])

  return (
    <div ref={catBubbleRef} className="pointer-events-none fixed top-0 left-0" style={{ visibility: 'hidden' }}>
      {fact && (
        <div className="relative max-w-60 rounded-2xl bg-white px-4 py-2.5 text-sm text-slate-900 shadow-lg">
          <span className="font-semibold">Mrrp! 🐾</span> {fact}
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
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
