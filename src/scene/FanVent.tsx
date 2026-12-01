import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, ExtrudeGeometry, Path, Shape, SRGBColorSpace, type Group } from 'three'
import { WINDOW } from './layout'
import { BEIGE_DARK, CHIP, SOLDER } from './retro'
import { SKY, useSkyPhase, type SkyPhase } from '../sky'
import { REDUCED_MOTION } from '../device'

// The case fan on the left wall, where the room gets its outside light. Behind
// the turning blades the opening glows in the sky's colours for the visitor's
// local time. (The light it casts into the room lives in Lights.tsx.)

const SIZE = 1.9
const HOLE = 0.82
const DEPTH = 0.16
const BLADES = 7
const SPEED = 2.4

export function FanVent() {
  const { center } = WINDOW
  const phase = useSkyPhase()
  const glow = useMemo(() => makeGlowTexture(phase), [phase])
  useEffect(() => () => glow.dispose(), [glow])
  const frame = useMemo(() => makeFrameGeometry(), [])
  useEffect(() => () => frame.dispose(), [frame])

  const blades = useRef<Group>(null)
  useFrame((_, delta) => {
    if (blades.current && !REDUCED_MOTION) blades.current.rotation.z -= delta * SPEED
  })

  return (
    // Rotate so local +z faces into the room (+x) and local x runs along the wall.
    <group position={[center.x + 0.01, center.y, center.z]} rotation-y={Math.PI / 2}>
      {/* Light from outside (unlit) */}
      <mesh position={[0, 0, 0.005]}>
        <circleGeometry args={[HOLE + 0.02, 56]} />
        <meshBasicMaterial map={glow} toneMapped={false} />
      </mesh>

      <mesh geometry={frame} castShadow receiveShadow>
        <meshStandardMaterial color={CHIP} roughness={0.6} />
      </mesh>
      {/* Corner screws */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => (
          <mesh key={`${sx}${sy}`} position={[sx * 0.82, sy * 0.82, DEPTH]}>
            <sphereGeometry args={[0.055, 12, 8]} />
            <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
          </mesh>
        )),
      )}

      {/* Blades and hub */}
      <group ref={blades} position={[0, 0, 0.08]}>
        {Array.from({ length: BLADES }, (_, i) => (
          <group key={i} rotation-z={(i / BLADES) * Math.PI * 2}>
            <mesh position={[0, 0.49, 0]} rotation-y={0.5}>
              <boxGeometry args={[0.3, 0.56, 0.015]} />
              <meshStandardMaterial color="#3a3b41" roughness={0.5} />
            </mesh>
          </group>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 28]} />
          <meshStandardMaterial color={CHIP} />
        </mesh>
        <mesh position={[0, 0, 0.052]}>
          <circleGeometry args={[0.17, 28]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      </group>

      {/* Wire guard */}
      {[0.32, 0.55, 0.78].map((r) => (
        <mesh key={r} position={[0, 0, DEPTH + 0.03]}>
          <torusGeometry args={[r, 0.014, 6, 48]} />
          <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
        </mesh>
      ))}
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} position={[0, 0, DEPTH + 0.03]} rotation-z={r + Math.PI / 4}>
          <boxGeometry args={[HOLE * 2 + 0.2, 0.026, 0.02]} />
          <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

/** Square frame with a round opening. */
function makeFrameGeometry() {
  const h = SIZE / 2
  const shape = new Shape()
  shape.moveTo(-h, -h)
  shape.lineTo(h, -h)
  shape.lineTo(h, h)
  shape.lineTo(-h, h)
  shape.closePath()
  const hole = new Path()
  hole.absarc(0, 0, HOLE, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  return new ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 40 })
}

/** Soft sky colours with a brighter patch, for the light behind the blades. */
function makeGlowTexture(phase: SkyPhase) {
  const palette = SKY[phase]
  const night = phase === 'night'
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!

  const sky = ctx.createLinearGradient(0, 0, 0, size)
  sky.addColorStop(0, palette.top)
  sky.addColorStop(0.6, palette.middle)
  sky.addColorStop(1, palette.bottom)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, size, size)

  const c = size / 2
  const glow = ctx.createRadialGradient(c, c, 0, c, c, c)
  glow.addColorStop(0, night ? 'rgba(200,210,255,0.3)' : 'rgba(255,252,240,0.75)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
