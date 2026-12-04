import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, type Points } from 'three'
import { CASE_BOX } from './layout'
import { REDUCED_MOTION } from '../device'

// Faint dust drifting in the case's airflow: in through the front fans,
// across the case towards the rear exhaust, rising a little towards the top
// fans. Points wrap round to the front when they leave at the back.
// Not raycastable, so they never get in the way of clicks.

const COUNT = 160
/** World units per second, front → rear. */
const FLOW = 0.55
const noRaycast = () => null

/** Small seeded PRNG, so the dust starts the same way every time (and render stays pure). */
function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export function Dust() {
  if (REDUCED_MOTION) return null
  return <DustPoints />
}

function DustPoints() {
  const points = useRef<Points>(null)
  const { geometry, seeds } = useMemo(() => {
    const random = seeded(42)
    const positions = new Float32Array(COUNT * 3)
    const seeds = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = CASE_BOX.minX + random() * (CASE_BOX.maxX - CASE_BOX.minX)
      positions[i * 3 + 1] = 2.4 + random() * (CASE_BOX.maxY - 2.6)
      positions[i * 3 + 2] = CASE_BOX.minZ + 0.6 + random() * (CASE_BOX.maxZ - CASE_BOX.minZ - 0.6)
      seeds[i] = random() * 10
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    return { geometry, seeds }
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }, delta) => {
    const attr = geometry.getAttribute('position') as BufferAttribute
    const p = attr.array as Float32Array
    const t = clock.elapsedTime
    const step = Math.min(delta, 0.05)
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i]
      const speed = FLOW * (0.6 + (s % 1) * 0.8)
      p[i * 3] -= speed * step
      // A gentle swirl, and a slow rise towards the top fans.
      p[i * 3 + 1] += (Math.sin(t * 0.7 + s) * 0.08 + 0.05) * step
      p[i * 3 + 2] += Math.cos(t * 0.5 + s * 2) * 0.06 * step
      if (p[i * 3] < CASE_BOX.minX || p[i * 3 + 1] > CASE_BOX.maxY - 0.2) {
        p[i * 3] = CASE_BOX.maxX - 0.3
        p[i * 3 + 1] = 2.4 + ((s * 7.31) % 1) * (CASE_BOX.maxY - 2.6)
      }
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={points} geometry={geometry} raycast={noRaycast}>
      <pointsMaterial size={0.035} color="#e8eef7" transparent opacity={0.45} depthWrite={false} sizeAttenuation />
    </points>
  )
}
