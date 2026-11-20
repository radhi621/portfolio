import type { ReactNode } from 'react'
import type { Vector3 } from 'three'
import { Html } from '@react-three/drei'
import { htmlLayerRef } from '../ui/anchors'

interface SurfaceHtmlProps {
  /** Width of the surface in world units. */
  width: number
  /** HTML resolution in CSS pixels (same aspect ratio as the surface). */
  px: { width: number; height: number }
  /** Clickable/scrollable only while the camera is focused on it. */
  interactive: boolean
  position?: Vector3 | [number, number, number]
  children: ReactNode
}

/**
 * Real HTML laid flat onto a 3D surface (laptop screen, wall boards).
 *
 * drei's <Html transform> maps 1 world unit to 400 / distanceFactor CSS px,
 * so we pick distanceFactor so that `px.width` pixels exactly fill `width`.
 * While not interactive, pointer events fall through to the 3D mesh behind,
 * so clicking the surface in the overview focuses the object.
 */
export function SurfaceHtml({ width, px, interactive, position, children }: SurfaceHtmlProps) {
  return (
    <Html
      transform
      occlude
      portal={htmlLayerRef}
      distanceFactor={(400 * width) / px.width}
      position={position}
      zIndexRange={[5, 0]}
      pointerEvents={interactive ? 'auto' : 'none'}
      style={{ width: px.width, height: px.height, pointerEvents: interactive ? 'auto' : 'none' }}
    >
      {children}
    </Html>
  )
}
