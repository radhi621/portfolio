import { useEffect, useMemo } from 'react'
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace } from 'three'
import { WINDOW } from './layout'
import { SKY, useSkyPhase, type SkyPhase } from '../sky'

// Window on the left wall. The sky outside follows the visitor's local time
// (same palette as the page backdrop): sunrise, blue sky with clouds, sunset,
// or a starry night with a moon.

const FRAME = 0.08
const DEPTH = 0.1

export function Window() {
  const { center, width, height } = WINDOW
  const phase = useSkyPhase()
  const sky = useMemo(() => makeSkyTexture(phase), [phase])
  useEffect(() => () => sky.dispose(), [sky])
  const curtain = useMemo(() => makeCurtainGeometry(0.55, height + 0.55), [height])

  return (
    // Rotate so local +z faces into the room (+x) and local x runs along the wall.
    <group position={[center.x + 0.01, center.y, center.z]} rotation-y={Math.PI / 2}>
      {/* Sky (unlit: it's light coming in from outside) */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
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

/** Paint the sky for a phase on a canvas (no image files needed). */
function makeSkyTexture(phase: SkyPhase) {
  const palette = SKY[phase]
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  const { width: w, height: h } = canvas

  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, palette.top)
  gradient.addColorStop(0.6, palette.middle)
  gradient.addColorStop(1, palette.bottom)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  const sun = (x: number, y: number, r: number, core: string, haloColor: string) => {
    const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3)
    halo.addColorStop(0, haloColor)
    halo.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = core
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  const clouds = (color: string, list: [number, number, number][]) => {
    ctx.fillStyle = color
    for (const [cx, cy, s] of list) {
      for (const [dx, dy, r] of [
        [0, 0, 30],
        [32, -10, 34],
        [66, 2, 28],
        [30, 12, 26],
      ]) {
        ctx.beginPath()
        ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  if (phase === 'day') {
    sun(380, 90, 34, '#fff6d5', 'rgba(255,244,200,1)')
    clouds('rgba(255,255,255,0.92)', [
      [110, 120, 1],
      [250, 210, 0.8],
      [430, 260, 0.7],
    ])
  } else if (phase === 'dawn' || phase === 'dusk') {
    // Big low sun near the horizon: left at dawn, right at dusk
    sun(phase === 'dawn' ? 120 : 390, 290, 40, '#ffe3a3', 'rgba(255,190,120,0.9)')
    clouds('rgba(255,190,190,0.55)', [
      [60, 110, 0.9],
      [300, 160, 0.7],
    ])
  } else {
    // Stars (deterministic pseudo-random so it's stable between renders)
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.4 + rand() * 0.6})`
      ctx.beginPath()
      ctx.arc(rand() * w, rand() * h * 0.85, rand() * 1.6 + 0.4, 0, Math.PI * 2)
      ctx.fill()
    }
    // Crescent moon: a full disc with a sky-coloured disc cutting into it
    ctx.fillStyle = '#fdf6d8'
    ctx.beginPath()
    ctx.arc(370, 100, 36, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = palette.top
    ctx.beginPath()
    ctx.arc(386, 90, 32, 0, Math.PI * 2)
    ctx.fill()
  }

  // Distant hills
  ctx.fillStyle = palette.hills
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h - 50 - Math.sin(x / 70) * 22 - Math.sin(x / 23) * 6)
  ctx.lineTo(w, h)
  ctx.fill()

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
