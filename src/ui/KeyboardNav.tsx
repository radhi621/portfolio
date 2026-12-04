import { useEffect, useRef } from 'react'
import { useStore } from '../store'

// Keyboard (and screen reader) access to everything you can click in the 3D
// scene. It's the first thing Tab reaches; hidden until then, it appears as a
// small menu in the top-left corner while any of its buttons has focus.

interface Item {
  label: string
  run: () => void
}

export function KeyboardNav() {
  const s = useStore()
  const list = useRef<HTMLUListElement>(null)
  /** Set when a menu item was used, so focus can come back after the menu changes. */
  const used = useRef(false)

  // Going inside or outside swaps the menu and removes the focused button;
  // put focus on the new menu's first item instead of losing it.
  useEffect(() => {
    if (!used.current || s.entering || s.fading) return
    used.current = false
    if (document.activeElement === document.body) list.current?.querySelector('button')?.focus()
  }, [s.place, s.entering, s.fading])

  if (s.quickView) return null
  const busy = s.entering || s.fading

  const items: Item[] =
    s.place === 'outside'
      ? [
          { label: 'Go inside (boot from the USB stick)', run: s.enterHouse },
          { label: 'Read the monitor', run: s.focusMonitor },
          { label: 'Print my CV (PDF)', run: s.printCv },
          { label: 'Quick view (everything on one page)', run: s.openQuickView },
          { label: s.soundOn ? 'Turn sound off' : 'Turn sound on', run: s.toggleSound },
        ]
      : [
          { label: 'Talk to Bolt', run: s.talkToRobot },
          { label: 'Guided tour', run: s.startTour },
          { label: 'Skills (RAM)', run: () => s.focusOn('memory') },
          { label: 'Projects (GPU display)', run: () => s.focusOn('projects') },
          { label: 'Status: GitHub, now and contact (system screen)', run: () => s.openLaptop() },
          { label: 'Achievements (sensor panel)', run: () => s.focusOn('achievements') },
          { label: 'Hobbies', run: () => s.setInfoCard('hobbies') },
          { label: 'Pet the cat', run: s.petCat },
          { label: s.rgbOn ? 'RGB: stealth white' : 'RGB: rainbow', run: s.toggleRgb },
          { label: 'Go back outside', run: s.leaveHouse },
          { label: 'Quick view (everything on one page)', run: s.openQuickView },
          { label: s.soundOn ? 'Turn sound off' : 'Turn sound on', run: s.toggleSound },
        ]

  return (
    <nav
      aria-label="Jump to"
      className="sr-only fixed top-3 left-3 z-50 focus-within:not-sr-only focus-within:fixed"
    >
      <div className="ui-panel p-3">
        <div className="ui-kicker mb-2 px-1">Jump to</div>
        <ul ref={list} className="flex flex-col gap-1.5">
          {items.map((item) => (
            <li key={item.label}>
              <button
                onClick={() => {
                  used.current = true
                  item.run()
                }}
                disabled={busy}
                className="ui-btn w-full justify-start px-3 py-1.5 text-left text-sm"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="ui-muted mt-2 px-1 text-xs">
          <span className="ui-kbd">Esc</span> goes back · <span className="ui-kbd">Tab</span> moves on
        </div>
      </div>
    </nav>
  )
}
