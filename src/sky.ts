import { useEffect, useState } from 'react'

// Time-of-day sky, shared by the page backdrop, the window and the window
// light, so the outside world always looks consistent.
//
// The phase follows the visitor's local clock. For previewing, add
// ?sky=dawn|day|dusk|night to the URL.

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night'

export interface SkyPalette {
  /** Vertical gradient, top to bottom. */
  top: string
  middle: string
  bottom: string
  /** Soft glow from the sun or moon, and where it sits on the page (CSS position). */
  glow: string
  glowAt: string
  /** Distant hills painted in the window. */
  hills: string
  /** The ground outside the room (unlit, so it follows the time of day, not the room's light switch). */
  ground: string
  /** Light coming in through the window. */
  windowLight: { color: string; intensity: number }
}

export const SKY: Record<SkyPhase, SkyPalette> = {
  dawn: {
    top: '#41508f',
    middle: '#e7947a',
    bottom: '#ffd9a0',
    glow: 'rgba(255, 205, 150, 0.55)',
    glowAt: '15% 90%',
    hills: '#5b7a5a',
    ground: '#f0dccd',
    windowLight: { color: '#ffd2a8', intensity: 0.9 },
  },
  day: {
    top: '#4a9fe0',
    middle: '#8cc6f0',
    bottom: '#d8eefc',
    glow: 'rgba(255, 250, 220, 0.65)',
    glowAt: '85% 8%',
    hills: '#6aa865',
    ground: '#eef2f5',
    windowLight: { color: '#cfe8ff', intensity: 1.2 },
  },
  dusk: {
    top: '#2a2f6b',
    middle: '#b5527a',
    bottom: '#f5a35a',
    glow: 'rgba(255, 170, 110, 0.5)',
    glowAt: '85% 90%',
    hills: '#4a4560',
    ground: '#b99aa5',
    windowLight: { color: '#ffb38a', intensity: 0.9 },
  },
  night: {
    top: '#060a1c',
    middle: '#141c40',
    bottom: '#2b2557',
    glow: 'rgba(170, 180, 255, 0.18)',
    glowAt: '82% 12%',
    hills: '#121a33',
    ground: '#1c2140',
    windowLight: { color: '#8796ff', intensity: 0.6 },
  },
}

const PHASES = Object.keys(SKY) as SkyPhase[]

export function getSkyPhase(date = new Date()): SkyPhase {
  const override = new URLSearchParams(window.location.search).get('sky')
  if (override && PHASES.includes(override as SkyPhase)) return override as SkyPhase

  const h = date.getHours()
  if (h >= 5 && h < 8) return 'dawn'
  if (h >= 8 && h < 17) return 'day'
  if (h >= 17 && h < 21) return 'dusk'
  return 'night'
}

/** Current sky phase; re-checked every minute so it changes while the page is open. */
export function useSkyPhase() {
  const [phase, setPhase] = useState(getSkyPhase)
  useEffect(() => {
    const id = setInterval(() => setPhase(getSkyPhase()), 60_000)
    return () => clearInterval(id)
  }, [])
  return phase
}
