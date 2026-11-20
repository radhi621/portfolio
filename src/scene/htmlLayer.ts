import { useMemo, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'

// Where drei <Html> surfaces (laptop screen, wall boards) put their DOM.
//
// They use occlude="blending": the HTML sits *under* the WebGL canvas, and
// the canvas punches a transparent hole where each surface is. Anything 3D in
// front (the robot, the chair…) then covers the HTML pixel-perfectly.
//
// For that to work — and for clicks to reach the HTML — the layer must live
// inside R3F's event-source element (events.connected), *before* the canvas.
// We create it ourselves, once, so its identity never changes: if drei picks
// its own target it can switch elements right after mount and race its React
// root into an empty state.

const ATTR = 'data-html-layer'

function getLayer(host: HTMLElement): HTMLElement {
  const existing = host.querySelector<HTMLElement>(`:scope > [${ATTR}]`)
  if (existing) return existing
  const layer = document.createElement('div')
  layer.setAttribute(ATTR, '')
  // `isolation` keeps drei's z-indexes contained in this layer.
  layer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;isolation:isolate;'
  host.prepend(layer)
  return layer
}

/** Portal ref for <Html>, or null until R3F has connected its events. */
export function useHtmlLayer(): RefObject<HTMLElement> | null {
  const connected = useThree((s) => s.events.connected) as HTMLElement | undefined
  return useMemo(() => (connected ? { current: getLayer(connected) } : null), [connected])
}
