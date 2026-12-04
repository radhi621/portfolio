import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { COLORS } from './palette'
import { rgbGlow } from './rgb'
import { REDUCED_MOTION } from '../../device'

interface FanProps {
  /** Frame size in cm (120 or 140 mm fans). */
  size?: number
  depth?: number
  /** Hue offset of its RGB ring. */
  hue?: number
  /** Turns per second; a ref lets the exhaust fan spin up. */
  speed?: number
  speedRef?: { current: number }
  position?: [number, number, number]
  rotation?: [number, number, number]
}

/**
 * A case fan in case-local centimetres: a square frame, an RGB ring and seven
 * curved blades. Its airflow axis is local z (it blows towards -z).
 */
export function Fan({ size = 12, depth = 2.5, hue = 0, speed = 1.4, speedRef, position, rotation }: FanProps) {
  const blades = useRef<Group>(null)
  const ring = useMemo(() => rgbGlow(hue), [hue])
  const r = size / 2

  useFrame((_, delta) => {
    if (!blades.current || REDUCED_MOTION) return
    blades.current.rotation.z -= delta * Math.PI * 2 * (speedRef?.current ?? speed)
  })

  return (
    <group position={position} rotation={rotation}>
      {/* Frame: a square with a round opening, drawn as four corner blocks and a rim */}
      {[
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ].map(([sx, sy]) => (
        <mesh key={`${sx}${sy}`} position={[sx * (r - 1.1), sy * (r - 1.1), 0]}>
          <boxGeometry args={[2.2, 2.2, depth]} />
          <meshStandardMaterial color={COLORS.plastic} roughness={0.5} />
        </mesh>
      ))}
      {/* Round duct inside the frame (a cylinder's axis is y; turn it onto the airflow axis z) */}
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[r - 0.25, r - 0.25, depth, 40, 1, true]} />
        <meshStandardMaterial color={COLORS.plastic} roughness={0.5} side={2} />
      </mesh>
      {/* RGB ring on both faces */}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 0, (side * depth) / 2]} material={ring}>
          <torusGeometry args={[r - 0.45, 0.22, 8, 48]} />
        </mesh>
      ))}

      <group ref={blades}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation-z={(i / 7) * Math.PI * 2}>
            <mesh position={[0, r * 0.5, 0]} rotation={[0, 0.5, 0.25]}>
              <boxGeometry args={[r * 0.48, r * 0.72, 0.12]} />
              <meshStandardMaterial color="#20232a" roughness={0.6} transparent opacity={0.92} />
            </mesh>
          </group>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[r * 0.28, r * 0.28, depth * 0.8, 24]} />
          <meshStandardMaterial color="#2a2e35" roughness={0.4} metalness={0.3} />
        </mesh>
      </group>
    </group>
  )
}
