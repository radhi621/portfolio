import type { ReactNode } from 'react'
import type { Vector3 } from 'three'
import { Html } from '@react-three/drei'
import { useHtmlLayer } from './htmlLayer'

interface SurfaceHtmlProps {
  /** Width of the surface in world units. */
  width: number
  /** HTML resolution in CSS pixels (same aspect ratio as the surface). */
  px: { width: number; height: number }
  /** Clickable/scrollable only while the camera is focused on it. */
  interactive: boolean
  position?: Vector3 | [number, number, number]
  /**
   * HTML isn't affected by scene lighting, so surfaces that don't emit light
   * (posters, not screens) are darkened with CSS when the room is dark.
   */
  dimmed?: boolean
  children: ReactNode
}

/**
 * Real HTML laid flat onto a 3D surface (laptop screen, wall boards).
 *
 * drei's <Html transform> maps 1 world unit to 400 / distanceFactor CSS px,
 * so we pick distanceFactor so that `px.width` pixels exactly fill `width`.
 *
 * occlude="blending" puts the HTML under the canvas and cuts a see-through
 * hole for it, so 3D objects in front (e.g. the robot) correctly cover it.
 * zIndexRange [1, 0] gives the canvas z-index 0: just above this HTML, but
 * still below the 2D UI (HUD, dialogue, tour) that comes after it in the page.
 *
 * While not interactive, pointer events fall through to the 3D mesh behind,
 * so clicking the surface in the overview focuses the object.
 */
export function SurfaceHtml({ width, px, interactive, position, dimmed = false, children }: SurfaceHtmlProps) {
  const layer = useHtmlLayer()
  if (!layer) return null

  return (
    <Html
      transform
      occlude="blending"
      portal={layer}
      distanceFactor={(400 * width) / px.width}
      position={position}
      zIndexRange={[1, 0]}
      pointerEvents={interactive ? 'auto' : 'none'}
      style={{
        width: px.width,
        height: px.height,
        pointerEvents: interactive ? 'auto' : 'none',
        filter: dimmed ? 'brightness(0.22) saturate(0.7)' : 'none',
        transition: 'filter 0.6s ease',
      }}
    >
      {children}
    </Html>
  )
}
