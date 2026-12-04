import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { REDUCED_MOTION } from '../device'
import { useStore } from '../store'

// Green "BIOS" boot screen shown while the 3D scene downloads and starts, so
// the first thing visitors see is on-theme rather than an empty sky. It offers
// the Quick View straight away for slow connections.

const LINES = [
  `BIOS v1.0  (c) ${profile.name}`,
  'Memory test ........ 32768 MB OK',
  'Detecting drives ... USB: BOOT (sdb1)',
  'Loading PORTFOLIO.EXE',
]
/** Never flash by too quickly, even when everything is cached. */
const MIN_MS = 1400
/** After this long, say so and point at the Quick View. */
const SLOW_MS = 12000
const FADE_MS = 500
const BAR_CELLS = 24

export function BootScreen() {
  const ready = useStore((s) => s.sceneReady)
  const openQuickView = useStore((s) => s.openQuickView)
  const [elapsed, setElapsed] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (gone) return
    const start = performance.now()
    const id = setInterval(() => setElapsed(performance.now() - start), 80)
    return () => clearInterval(id)
  }, [gone])

  // Fade out once the scene is up and the minimum time has passed, then unmount.
  const fading = ready && elapsed >= MIN_MS
  useEffect(() => {
    if (!fading) return
    const id = setTimeout(() => setGone(true), FADE_MS)
    return () => clearTimeout(id)
  }, [fading])

  // Q opens the Quick View while booting.
  useEffect(() => {
    if (gone) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'q' || e.key === 'Q') openQuickView()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gone, openQuickView])

  if (gone) return null

  // One line appears every 300 ms (all at once with reduced motion).
  const shownLines = REDUCED_MOTION ? LINES.length : Math.min(LINES.length, Math.floor(elapsed / 300) + 1)
  // The bar creeps towards 90% while loading and fills when ready.
  const progress = ready ? 1 : 0.9 * (1 - Math.exp(-elapsed / 2500))
  const filled = Math.round(progress * BAR_CELLS)

  return (
    <div
      className="crt term-panel fixed inset-0 z-45 flex items-center justify-center border-0 shadow-none transition-opacity"
      style={{
        // Solid, so nothing behind shows through while booting.
        background: '#06140c',
        opacity: fading ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: fading ? 'none' : 'auto',
      }}
      role="status"
      aria-live="polite"
      aria-label={ready ? 'Portfolio loaded' : 'Loading the portfolio'}
    >
      <div className="term-glow w-full max-w-md px-6 text-sm sm:text-base">
        {LINES.slice(0, shownLines).map((line) => (
          <div key={line}>{line}</div>
        ))}
        <div className="mt-4 whitespace-pre" aria-hidden>
          [{'▓'.repeat(filled)}
          {'░'.repeat(BAR_CELLS - filled)}] {Math.round(progress * 100)}%
        </div>
        {elapsed > SLOW_MS && !ready && (
          <div className="term-bright mt-4">The 3D part is taking a while on this connection.</div>
        )}
        <button onClick={openQuickView} className="term-btn mt-6 px-3 py-1.5 text-sm">
          [Q] Skip to Quick view (no 3D)
        </button>
      </div>
    </div>
  )
}
