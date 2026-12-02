import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import { profile } from '../data/profile'
import { catBubbleRef, doorHintRef, robotHintRef } from './anchors'
import { KeyboardNav } from './KeyboardNav'

const CAT_BUBBLE_MS = 5000
const BUTTON = 'term-btn px-3 py-1.5 text-sm'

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
      <KeyboardNav />
      <div
        className={`pointer-events-none absolute top-0 left-0 p-4 transition-opacity duration-500 sm:p-6 ${
          overview ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* A small terminal, so it stays readable on any sky or ground */}
        <div className="term-panel px-3 py-2">
          <div className="term-bright term-glow text-base font-bold sm:text-lg">&gt; {profile.name}</div>
          <div className="text-xs sm:text-sm">{profile.role}</div>
        </div>
      </div>

      <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
        {/* The tour panel has its own Skip button */}
        {focus !== 'overview' && !touring && (
          <button onClick={goOverview} className={BUTTON}>
            ← Back <span className="term-dim ml-1 hidden sm:inline">[Esc]</span>
          </button>
        )}

        {/* Icon-only below tablet width, so the buttons never collide with the name label */}
        {overview &&
          (place === 'outside' ? (
            // Same as clicking the floppy door (also reachable by keyboard).
            <button onClick={enterHouse} className={BUTTON} title="Go into the room" aria-label="Go inside">
              🚪<span className="ml-1.5 hidden md:inline">Go inside</span>
            </button>
          ) : (
            <>
              <button onClick={leaveHouse} className={BUTTON} title="Back to the house" aria-label="Go outside">
                🏠<span className="ml-1.5 hidden md:inline">Outside</span>
              </button>
              <button onClick={startTour} className={BUTTON} title="Let Bolt show you around" aria-label="Guided tour">
                🧭<span className="ml-1.5 hidden md:inline">Tour</span>
              </button>
            </>
          ))}
        {/* Shortcut to the plain 2D page (same as walking through the door) */}
        {overview && (
          <button onClick={openQuickView} className={BUTTON} title="Everything on one plain page" aria-label="Quick view">
            ⚡<span className="ml-1.5 hidden md:inline">Quick view</span>
          </button>
        )}
        <SoundToggle />
      </div>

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
      {show && <TerminalHint title="BOLT.EXE" text="click me to say hi" />}
    </div>
  )
}

/** Speaker button for the retro sound effects (off until the visitor turns them on). */
function SoundToggle() {
  const soundOn = useStore((s) => s.soundOn)
  const toggleSound = useStore((s) => s.toggleSound)
  return (
    <button
      onClick={toggleSound}
      className={BUTTON}
      aria-pressed={soundOn}
      aria-label="Sound effects"
      title={soundOn ? 'Turn sound off' : 'Turn sound on'}
    >
      {soundOn ? '🔊' : '🔇'}
      <span className="ml-1.5 hidden md:inline">Sound {soundOn ? 'on' : 'off'}</span>
    </button>
  )
}

/** Bubble above the floppy door outside (positioned by the scene's ScreenAnchor). */
function DoorHint() {
  const show = useStore((s) => s.place === 'outside' && !s.entering && !s.fading && !s.quickView)
  return (
    <div ref={doorHintRef} className="pointer-events-none fixed top-0 left-0" style={{ visibility: 'hidden' }}>
      {show && <TerminalHint title="DRIVE A:" text="click the floppy to come in" />}
    </div>
  )
}

/** A tiny terminal window with a prompt and a blinking cursor, like the screens in the scene. */
function TerminalHint({ title, text }: { title: string; text: string }) {
  return (
    <div className="term-panel terminal-float mb-2 overflow-hidden whitespace-nowrap">
      <div className="flex items-center justify-between gap-6 bg-[#14543a] px-2 py-0.5 text-[11px] font-bold text-[#d7ffe6]">
        <span>{title}</span>
        <span aria-hidden>_ □ ×</span>
      </div>
      <div className="term-glow px-3 py-1.5 text-sm">
        &gt; {text}
        <span className="terminal-cursor">█</span>
      </div>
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
        <div className="term-panel relative mb-2 max-w-64 px-3 py-2 text-sm">
          <span className="term-bright font-bold">CAT.EXE&gt; Mrrp! 🐾</span> {fact}
          {/* Little pointer down towards the cat */}
          <span className="absolute -bottom-[9px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#2f9c5c] bg-[#06140c]" />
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
        <div className="term-panel term-glow px-2.5 py-1 text-sm font-bold whitespace-nowrap">&gt; {hovered}</div>
      )}
    </div>
  )
}
