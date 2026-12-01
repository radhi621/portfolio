import { useMemo, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'

/** Gap kept between a pinned element and the screen edge, in px. */
const EDGE = 8

/**
 * Pins a regular DOM element (rendered outside the Canvas) to a 3D point.
 * Each frame the point is projected to screen space and written straight to
 * the element's transform — no React re-renders, no extra React roots.
 */
export function ScreenAnchor({ position, target }: { position: Vector3; target: RefObject<HTMLElement | null> }) {
  const v = useMemo(() => new Vector3(), [])

  useFrame(({ camera, size }) => {
    const el = target.current
    if (!el) return
    v.copy(position).project(camera)
    // Centred over the point, but nudged sideways to stay on screen.
    const half = el.offsetWidth / 2
    const x = Math.min(Math.max(((v.x + 1) / 2) * size.width, half + EDGE), size.width - half - EDGE)
    const y = ((1 - v.y) / 2) * size.height
    // Writing styles directly is the point: it avoids a React render every frame.
    // oxlint-disable-next-line react/immutability
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`
    el.style.visibility = v.z < 1 ? 'visible' : 'hidden'
  })

  return null
}
