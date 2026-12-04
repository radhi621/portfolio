import { useEffect, useRef, useSyncExternalStore } from 'react'
import { browseHistory, complete, scrollShell, setInput, shell, submit, subscribeShell } from '../scene/house/shell'
import { useStore } from '../store'

// Keyboard input for the terminal on the desk monitor. While the camera is
// zoomed in on it, a hidden text field keeps the focus (so phones show their
// keyboard too) and feeds what's typed to the shell; the monitor draws it.
// The mouse wheel, a finger swipe, Page Up/Down or (on touch screens) the
// ▲ ▼ buttons scroll back through the output. A small bar at the bottom says
// how it works, and taps it back into focus.

/** Screen pixels of finger travel per terminal row. */
const SWIPE_PX_PER_ROW = 22

const getInput = () => shell.input

export function TerminalInput() {
  const active = useStore((s) => s.place === 'outside' && s.focus === 'monitor' && !s.quickView)
  const input = useSyncExternalStore(subscribeShell, getInput)
  const field = useRef<HTMLInputElement>(null)

  // Focus the field when zooming in, keep it focused while zoomed in, and
  // scroll with the wheel or a finger swipe anywhere on the screen.
  useEffect(() => {
    const el = field.current
    if (!active || !el) return
    const focus = () => el.focus({ preventScroll: true })
    const id = setTimeout(focus, 50)

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) scrollShell(e.deltaY < 0 ? 3 : -3)
    }
    // A swipe: dragging the finger down shows older lines, like any scroll view.
    // Raw touch events, not pointer events: with the on-screen keyboard open,
    // phones treat a drag as panning the page and cancel the pointer events.
    // preventDefault stops that panning while the terminal is in use.
    let lastY: number | null = null
    let moved = 0
    const onTouchStart = (e: TouchEvent) => {
      lastY = e.touches[0]?.clientY ?? null
      moved = 0
    }
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY
      if (lastY === null || y === undefined) return
      e.preventDefault()
      moved += y - lastY
      lastY = y
      const rows = Math.trunc(moved / SWIPE_PX_PER_ROW)
      if (rows !== 0) {
        scrollShell(rows)
        moved -= rows * SWIPE_PX_PER_ROW
      }
    }
    const onTouchEnd = () => {
      lastY = null
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    window.addEventListener('pointerup', focus)
    return () => {
      clearTimeout(id)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('pointerup', focus)
      el.blur()
    }
  }, [active])

  if (!active) return null
  return (
    <>
      <input
        ref={field}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            submit()
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            browseHistory(e.key === 'ArrowUp' ? -1 : 1)
          } else if (e.key === 'PageUp' || e.key === 'PageDown') {
            e.preventDefault()
            scrollShell(e.key === 'PageUp' ? 10 : -10)
          } else if (e.key === 'Tab') {
            e.preventDefault()
            complete()
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
            // The screen only draws the cursor at the end of the line.
            e.preventDefault()
          }
        }}
        className="fixed bottom-0 left-0 h-px w-px opacity-0"
        aria-label="Terminal: type a command, then press Enter. Type help for the list."
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      {/* Scroll buttons for touch screens, up top so the on-screen keyboard never covers them.
          preventDefault on pointerdown keeps the focus (and so the keyboard) in the text field. */}
      <div className="absolute top-20 right-4 hidden flex-col gap-2 pointer-coarse:flex">
        {[
          { label: 'Scroll up', rows: 6, d: 'm18 15-6-6-6 6' },
          { label: 'Scroll down', rows: -6, d: 'm6 9 6 6 6-6' },
        ].map(({ label, rows, d }) => (
          <button
            key={label}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => scrollShell(rows)}
            className="ui-btn h-11 w-11 justify-center p-0"
            aria-label={label}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={d} />
            </svg>
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-6">
        <button
          onClick={() => field.current?.focus()}
          className="ui-panel ui-muted pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm whitespace-nowrap"
        >
          {/* Phones get the short version (and no Esc key) */}
          <span className="ui-strong font-medium">
            <span className="sm:hidden">Tap to type</span>
            <span className="hidden sm:inline">Type a command</span>
          </span>
          · try <span className="ui-kbd">help</span>
          <span className="hidden items-center gap-2 sm:inline-flex">
            · <span className="ui-kbd">↵</span> runs · <span className="ui-kbd">Esc</span> leaves
          </span>
        </button>
      </div>
    </>
  )
}
