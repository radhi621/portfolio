import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { REDUCED_MOTION } from '../device'
import { useStore } from '../store'

// Loading screen shown while the 3D scene downloads and starts: your name, a
// progress bar and what's "booting", so the first thing visitors see is
// on-theme rather than an empty page. It offers the Quick View straight away
// for slow connections.

const STEPS = ['Powering on', 'Checking memory', 'Detecting the USB stick', 'Loading the scene']
/** Never flash by too quickly, even when everything is cached. */
const MIN_MS = 1400
/** After this long, say so and point at the Quick View. */
const SLOW_MS = 12000
const FADE_MS = 500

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

  // A new step every 350 ms (straight to the last with reduced motion).
  const step = REDUCED_MOTION ? STEPS.length - 1 : Math.min(STEPS.length - 1, Math.floor(elapsed / 350))
  // The bar creeps towards 90% while loading and fills when ready.
  const progress = ready ? 1 : 0.9 * (1 - Math.exp(-elapsed / 2500))

  return (
    <div
      className="fixed inset-0 z-45 flex items-center justify-center transition-opacity"
      style={{
        // Solid, so nothing behind shows through while booting.
        background: 'radial-gradient(ellipse at 50% 40%, #14261d 0%, #0b0d12 60%)',
        opacity: fading ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: fading ? 'none' : 'auto',
      }}
      role="status"
      aria-live="polite"
      aria-label={ready ? 'Portfolio loaded' : 'Loading the portfolio'}
    >
      <div className="flex w-full max-w-sm flex-col items-center px-6 text-center">
        {/* Bolt's face as the logo */}
        <div className="flex h-14 w-14 items-center justify-center gap-2 rounded-2xl bg-[#e6dcc3] shadow-lg" aria-hidden>
          <span className="h-3.5 w-2.5 rounded-full bg-[#0f172a]" />
          <span className="h-3.5 w-2.5 rounded-full bg-[#0f172a]" />
        </div>
        <h1 className="ui-strong mt-5 text-2xl font-semibold tracking-tight">{profile.name}</h1>
        <p className="ui-muted mt-1 text-sm">{profile.role}</p>

        <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-white/10" aria-hidden>
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <div className="ui-muted mt-3 flex w-full justify-between text-xs" aria-hidden>
          <span>{ready ? 'Ready' : `${STEPS[step]}…`}</span>
          <span className="tabular-nums">{Math.round(progress * 100)}%</span>
        </div>
        {elapsed > SLOW_MS && !ready && (
          <p className="mt-4 text-sm text-gray-300">The 3D part is taking a while on this connection.</p>
        )}
        <button onClick={openQuickView} className="ui-btn mt-8 h-10 px-4 text-sm">
          Skip to Quick view <span className="ui-kbd">Q</span>
        </button>
      </div>
    </div>
  )
}
