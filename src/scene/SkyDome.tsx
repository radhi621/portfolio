import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, CanvasTexture, Color, SRGBColorSpace, Vector3, type Group, type MeshBasicMaterial } from 'three'
import { SKY } from '../sky'
import { useStore } from '../store'

// The synthwave sky, drawn in 3D so its horizon lines up with the ground: a
// big dome around the camera (it moves with the camera, so it never gets
// closer or clipped) and a striped retro sun sitting on the horizon behind
// the house. Both are unlit; inside, they dim when the room lights are off.

const DOME_RADIUS = 90
/** Which way the sun is, seen from the camera: behind the house from the starting view. */
const SUN_DIRECTION = new Vector3(-0.55, 0, -0.84).normalize()
const SUN_DISTANCE = 82
const SUN_SIZE = 26
/** Where the sun's flat bottom sits, relative to eye level (a little below, where the ground meets the sky). */
const SUN_BOTTOM = -2.2
/** The sun's canvas is cut off this far down, as a fraction of its height. */
const SUN_CUT = 0.82

const DIMMED = new Color('#5a5a6a')
const FULL = new Color('#ffffff')

const noRaycast = () => null

export function SkyDome() {
  const dark = useStore((s) => !s.lightsOn && s.place === 'inside')
  const dome = useMemo(() => makeDomeTexture(), [])
  const sun = useMemo(() => makeSunTexture(), [])
  const halo = useMemo(() => makeHaloTexture(), [])
  useEffect(
    () => () => {
      dome.dispose()
      sun.dispose()
      halo.dispose()
    },
    [dome, sun, halo],
  )

  const group = useRef<Group>(null)
  const sunGroup = useRef<Group>(null)
  const materials = useRef<(MeshBasicMaterial | null)[]>([])

  useFrame(({ camera }, delta) => {
    // Follow the camera (but not its rotation), so the sky is always the same distance away.
    group.current?.position.copy(camera.position)
    // The sun always faces the camera.
    sunGroup.current?.lookAt(camera.position)
    // Fade towards dim when the room lights are switched off.
    for (const m of materials.current) m?.color.lerp(dark ? DIMMED : FULL, Math.min(1, delta * 4))
  })

  const sunCenterY = SUN_BOTTOM + SUN_SIZE * (SUN_CUT - 0.5)
  const sunPosition = SUN_DIRECTION.clone().multiplyScalar(SUN_DISTANCE).setY(sunCenterY)
  const keep = (i: number) => (m: MeshBasicMaterial | null) => {
    materials.current[i] = m
  }

  return (
    <group ref={group}>
      <mesh renderOrder={-3} raycast={noRaycast}>
        <sphereGeometry args={[DOME_RADIUS, 64, 32]} />
        <meshBasicMaterial ref={keep(0)} map={dome} side={BackSide} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      <group ref={sunGroup} position={sunPosition}>
        <mesh renderOrder={-2} raycast={noRaycast} position-z={-0.5}>
          <planeGeometry args={[SUN_SIZE * 2.4, SUN_SIZE * 2.4]} />
          <meshBasicMaterial ref={keep(1)} map={halo} transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh renderOrder={-1} raycast={noRaycast}>
          <planeGeometry args={[SUN_SIZE, SUN_SIZE]} />
          <meshBasicMaterial ref={keep(2)} map={sun} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * The dome's colours, painted top (straight up) to bottom (straight down); a
 * sphere's texture maps the canvas's middle row onto the horizon. Stars are
 * scattered over the darker upper part.
 */
function makeDomeTexture() {
  const W = 2048
  const H = 1024
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const d = SKY.dome

  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, d.zenith)
  g.addColorStop(0.3, d.high)
  g.addColorStop(0.42, d.mid)
  g.addColorStop(0.47, d.low)
  g.addColorStop(0.493, d.glow)
  g.addColorStop(0.5, d.horizon)
  g.addColorStop(0.507, d.glow)
  g.addColorStop(0.53, d.underHorizon)
  g.addColorStop(0.6, d.below)
  g.addColorStop(1, d.below)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  // Stars: square pixels, brighter and denser towards the top.
  let seed = 23
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 700; i++) {
    const y = Math.pow(rand(), 1.6) * H * 0.42
    const size = rand() < 0.15 ? 3 : 2
    ctx.fillStyle = `rgba(255, 235, 255, ${0.35 + rand() * 0.65 * (1 - y / (H * 0.42))})`
    ctx.fillRect(rand() * W, y, size, size)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** The retro sun: yellow to pink, sliced by stripes that thicken towards its flat bottom. */
function makeSunTexture() {
  const S = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const ctx = canvas.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, S)
  g.addColorStop(0.05, SKY.sun.top)
  g.addColorStop(0.5, SKY.sun.middle)
  g.addColorStop(0.85, SKY.sun.bottom)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S * 0.47, 0, Math.PI * 2)
  ctx.fill()

  // Cut the stripes and the flat bottom out of the disc.
  ctx.globalCompositeOperation = 'destination-out'
  let y = S * 0.5
  for (let i = 0; y < S * SUN_CUT; i++) {
    const gap = 4 + i * 3.2
    ctx.fillRect(0, y, S, gap)
    y += gap + 26 - i * 1.6
  }
  ctx.fillRect(0, S * SUN_CUT, S, S)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Soft pink glow behind the sun. */
function makeHaloTexture() {
  const S = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  g.addColorStop(0, 'rgba(255, 110, 170, 0.55)')
  g.addColorStop(0.45, 'rgba(255, 70, 150, 0.18)')
  g.addColorStop(1, 'rgba(255, 70, 150, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
