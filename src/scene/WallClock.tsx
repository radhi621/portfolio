import { useRef, type Ref } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { CLOCK_POSITION } from './layout'

// Wall clock that shows the visitor's real local time.

const RADIUS = 0.32
const DEPTH = 0.05

export function WallClock() {
  const hour = useRef<Group>(null)
  const minute = useRef<Group>(null)
  const second = useRef<Group>(null)

  useFrame(() => {
    const now = new Date()
    const s = now.getSeconds() + now.getMilliseconds() / 1000
    const m = now.getMinutes() + s / 60
    const h = (now.getHours() % 12) + m / 60
    // Clockwise when looking at the face (which faces +z) means negative z rotation.
    if (second.current) second.current.rotation.z = -(s / 60) * Math.PI * 2
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2
  })

  return (
    <group position={[CLOCK_POSITION.x, CLOCK_POSITION.y, CLOCK_POSITION.z + DEPTH / 2]}>
      {/* Body + face */}
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[RADIUS, RADIUS, DEPTH, 40]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0, DEPTH / 2 + 0.001]}>
        <circleGeometry args={[RADIUS - 0.035, 40]} />
        <meshStandardMaterial color="#fffaf0" />
      </mesh>

      {/* Hour ticks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2
        const r = RADIUS - 0.07
        const major = i % 3 === 0
        return (
          <mesh key={i} position={[Math.sin(a) * r, Math.cos(a) * r, DEPTH / 2 + 0.003]} rotation-z={-a}>
            <planeGeometry args={[major ? 0.022 : 0.012, major ? 0.06 : 0.035]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
        )
      })}

      {/* Hands: each group rotates around the centre; the bar is offset upward. */}
      <Hand ref={hour} length={0.15} width={0.024} color="#1f2937" z={0.006} />
      <Hand ref={minute} length={0.23} width={0.016} color="#1f2937" z={0.009} />
      <Hand ref={second} length={0.25} width={0.007} color="#dc2626" z={0.012} />
      <mesh position={[0, 0, DEPTH / 2 + 0.014]}>
        <circleGeometry args={[0.018, 16]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  )
}

interface HandProps {
  ref: Ref<Group>
  length: number
  width: number
  color: string
  z: number
}

function Hand({ ref, length, width, color, z }: HandProps) {
  return (
    <group ref={ref} position={[0, 0, DEPTH / 2 + z]}>
      <mesh position={[0, length / 2 - 0.03, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}
