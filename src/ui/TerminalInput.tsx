import { useEffect, useRef, useSyncExternalStore } from 'react'
import { browseHistory, complete, setInput, shell, submit, subscribeShell } from '../scene/house/shell'
import { useStore } from '../store'

// Keyboard input for the terminal on the desk monitor. While the camera is
// zoomed in on it, a hidden text field keeps the focus (so phones show their
// keyboard too) and feeds what's typed to the shell; the monitor draws it.
// A small bar at the bottom says how it works, and taps it back into focus.

const getInput = () => shell.input

export function TerminalInput() {
  const active = useStore((s) => s.place === 'outside' && s.focus === 'monitor' && !s.quickView)
  const input = useSyncExternalStore(subscribeShell, getInput)
  const field = useRef<HTMLInputElement>(null)

  // Focus the field when zooming in, and keep it focused while zoomed in.
  useEffect(() => {
    const el = field.current
    if (!active || !el) return
    const focus = () => el.focus({ preventScroll: true })
    const id = setTimeout(focus, 50)
    window.addEventListener('pointerup', focus)
    return () => {
      clearTimeout(id)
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
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-6">
        <button
          onClick={() => field.current?.focus()}
          className="ui-panel ui-muted pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm"
        >
          <span className="ui-strong font-medium">Type a command</span>
          · try <span className="ui-kbd">help</span> · <span className="ui-kbd">↵</span> runs ·{' '}
          <span className="ui-kbd">Esc</span> leaves
        </button>
      </div>
    </>
  )
}
