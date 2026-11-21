import { useEffect, useMemo } from 'react'
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace } from 'three'
import { WINDOW } from './layout'
import { SKY, useSkyPhase, type SkyPhase } from '../sky'

// Frosted window on the left wall. The glass glows in the sky's colours for
// the visitor's local time (same palette as the page backdrop), with a soft
// bright patch where the sun or moon is, but shows no scenery.

const FRAME = 0.08
const DEPTH = 0.1

export function Window() {
  const { center, width, height } = WINDOW
  const phase = useSkyPhase()
  const glass = useMemo(() => makeFrostedTexture(phase), [phase])
  useEffect(() => () => glass.dispose(), [glass])
  const curtain = useMemo(() => makeCurtainGeometry(0.55, height + 0.55), [height])

  return (
    // Rotate so local +z faces into the room (+x) and local x runs along the wall.
    <group position={[center.x + 0.01, center.y, center.z]} rotation-y={Math.PI / 2}>
      {/* Frosted glass (unlit: it's light coming in from outside) */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={glass} toneMapped={false} />
      </mesh>

      {/* Frame */}
      {[
        { pos: [0, height / 2 + FRAME / 2, DEPTH / 2], size: [width + FRAME * 2, FRAME, DEPTH] },
        { pos: [0, -height / 2 - FRAME / 2, DEPTH / 2], size: [width + FRAME * 2, FRAME, DEPTH] },
        { pos: [-width / 2 - FRAME / 2, 0, DEPTH / 2], size: [FRAME, height, DEPTH] },
        { pos: [width / 2 + FRAME / 2, 0, DEPTH / 2], size: [FRAME, height, DEPTH] },
        // Mullions
        { pos: [0, 0, 0.03], size: [0.045, height, 0.04] },
        { pos: [0, 0, 0.03], size: [width, 0.045, 0.04] },
      ].map((p, i) => (
        <mesh key={i} position={p.pos as [number, number, number]} castShadow>
          <boxGeometry args={p.size as [number, number, number]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      ))}

      {/* Sill */}
      <mesh position={[0, -height / 2 - FRAME - 0.02, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.4, 0.05, 0.26]} />
        <meshStandardMaterial color="#f3ede4" />
      </mesh>
      <Cactus position={[0.55, -height / 2 - FRAME, 0.14]} />

      {/* Curtain rod + curtains */}
      <mesh position={[0, height / 2 + 0.22, 0.18]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, width + 1.1, 10]} />
        <meshStandardMaterial color="#3f2f24" metalness={0.4} roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={curtain}
          position={[side * (width / 2 + 0.12), 0.22 - 0.275 + 0.0, 0.16]}
          castShadow
        >
          <meshStandardMaterial color="#c2694a" roughness={0.9} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

function Cactus({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.14, 16]} />
        <meshStandardMaterial color="#c2410c" />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <capsuleGeometry args={[0.05, 0.16, 4, 10]} />
        <meshStandardMaterial color="#4d7c0f" />
      </mesh>
      <mesh position={[0.07, 0.27, 0]} rotation-z={-0.9} castShadow>
        <capsuleGeometry args={[0.025, 0.07, 4, 8]} />
        <meshStandardMaterial color="#4d7c0f" />
      </mesh>
    </group>
  )
}

/** A plane with gentle vertical folds. */
function makeCurtainGeometry(width: number, height: number) {
  const geo = new PlaneGeometry(width, height, 28, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, Math.sin((x / width) * Math.PI * 7) * 0.035)
  }
  geo.computeVertexNormals()
  return geo
}

/** Where the sun or moon glows through the glass, as fractions of width/height. */
const GLOW_AT: Record<SkyPhase, [number, number]> = {
  dawn: [0.25, 0.72],
  day: [0.72, 0.25],
  dusk: [0.75, 0.72],
  night: [0.7, 0.28],
}

/**
 * Paint frosted glass for a phase on a canvas (no image files needed): the
 * sky's colours, softened and milky, with a diffuse glow where the sun or
 * moon is and a fine grain. Nothing outside is recognisable.
 */
function makeFrostedTexture(phase: SkyPhase) {
  const palette = SKY[phase]
  const night = phase === 'night'
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  const { width: w, height: h } = canvas

  // Sky colours, top to bottom.
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, palette.top)
  gradient.addColorStop(0.6, palette.middle)
  gradient.addColorStop(1, palette.bottom)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  // Diffuse glow of the sun or moon scattered by the glass.
  const [gx, gy] = GLOW_AT[phase]
  const glow = ctx.createRadialGradient(gx * w, gy * h, 0, gx * w, gy * h, w * 0.6)
  glow.addColorStop(0, night ? 'rgba(220,225,255,0.45)' : 'rgba(255,250,235,0.85)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Milky frosting: lightens and washes out the colours (less at night, so
  // the glass doesn't glow brighter than the dark sky behind it).
  ctx.fillStyle = night ? 'rgba(200,210,255,0.12)' : 'rgba(255,255,255,0.42)'
  ctx.fillRect(0, 0, w, h)

  // Fine grain (deterministic so it doesn't shimmer between renders).
  let seed = 11
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.05)'
    ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5)
  }

  // A faint diagonal sheen so it reads as glass.
  const sheen = ctx.createLinearGradient(0, 0, w, h)
  sheen.addColorStop(0.3, 'rgba(255,255,255,0)')
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.12)')
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
