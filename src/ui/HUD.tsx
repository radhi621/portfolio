import { useEffect, useRef, type ReactNode } from 'react'
import { useStore } from '../store'
import { profile } from '../data/profile'
import { catBubbleRef, doorHintRef } from './anchors'
import { Icon } from './Icon'
import { KeyboardNav } from './KeyboardNav'

const CAT_BUBBLE_MS = 5000
const BUTTON = 'ui-btn h-10 px-3 text-sm'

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

      <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
        {/* The tour panel has its own Skip button */}
        {focus !== 'overview' && !touring && (
          <button onClick={goOverview} className={BUTTON}>
            <Icon name="back" />
            Back <span className="ui-kbd ml-0.5 hidden sm:inline">Esc</span>
          </button>
        )}

        {/* Icon-only on phones, where the labels wouldn't fit */}
        {overview &&
          (place === 'outside' ? (
            // Same as clicking the USB stick (also reachable by keyboard).
            <button onClick={enterHouse} className={BUTTON} title="Boot from the USB stick and go inside the PC" aria-label="Go inside">
              <Icon name="enter" />
              <span className="hidden sm:inline">Go inside</span>
            </button>
          ) : (
            <>
              <button onClick={leaveHouse} className={BUTTON} title="Back out to the desk" aria-label="Go outside">
                <Icon name="home" />
                <span className="hidden sm:inline">Outside</span>
              </button>
              <button onClick={startTour} className={BUTTON} title="Let Bolt show you around" aria-label="Guided tour">
                <Icon name="compass" />
                <span className="hidden sm:inline">Tour</span>
              </button>
            </>
          ))}
        {/* Shortcut to the plain 2D page (same as the exhaust fan inside or the mouse outside) */}
        {overview && (
          <button onClick={openQuickView} className={BUTTON} title="Everything on one plain page" aria-label="Quick view">
            <Icon name="zap" />
            <span className="hidden sm:inline">Quick view</span>
          </button>
        )}
        <SoundToggle />
      </div>

      <HoverTooltip />
      <DoorHint />
      <CatBubble />
    </>
  )
}

/** Speaker button for the sound effects (off until the visitor turns them on). */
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
      <Icon name={soundOn ? 'volume' : 'mute'} />
      <span className="hidden sm:inline">Sound {soundOn ? 'on' : 'off'}</span>
    </button>
  )
}

/** Bubble above the USB stick outside (positioned by the scene's ScreenAnchor). */
function DoorHint() {
  const show = useStore((s) => s.place === 'outside' && s.focus === 'overview' && !s.entering && !s.fading && !s.quickView)
  const enterHouse = useStore((s) => s.enterHouse)
  return (
    <div ref={doorHintRef} className="pointer-events-none fixed top-0 left-0" style={{ visibility: 'hidden' }}>
      {show && (
        <Hint onClick={enterHouse}>
          <span className="ui-strong font-medium">Click the BOOT stick</span>
          <span className="ui-muted">to go inside</span>
        </Hint>
      )}
    </div>
  )
}

/**
 * A floating glass pill with a pulsing dot, pointing down at something in the
 * scene. Tapping the pill does the same as clicking the thing (handy on phones,
 * where the thing itself is small).
 */
function Hint({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <div className="ui-float relative mb-3 flex flex-col items-center">
      <button
        onClick={onClick}
        className="ui-panel pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-full py-2 pr-4 pl-3 text-sm whitespace-nowrap transition-colors hover:bg-[rgb(30_33_40/0.85)]"
      >
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          <span className="ui-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        </span>
        <Icon name="pointer" className="h-4 w-4 text-[var(--accent)]" />
        {children}
      </button>
      <Pointer />
    </div>
  )
}

/** The little triangle under a bubble, pointing at its target. */
function Pointer() {
  return (
    <span
      aria-hidden
      className="-mt-[7px] h-3 w-3 rotate-45 rounded-[2px] border-r border-b border-white/10 bg-[rgb(14_16_21/0.85)]"
    />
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
        <div className="mb-2 flex flex-col items-center">
          <div className="ui-panel max-w-64 rounded-2xl px-4 py-3 text-sm leading-relaxed">
            <div className="ui-kicker mb-1">Mrrp! 🐾</div>
            <span className="ui-strong">{fact}</span>
          </div>
          <Pointer />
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
        <div className="ui-panel ui-strong rounded-lg px-2.5 py-1 text-[13px] font-medium whitespace-nowrap">{hovered}</div>
      )}
    </div>
  )
}
