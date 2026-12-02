import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, CanvasTexture, SRGBColorSpace, type Mesh } from 'three'
import { useStore } from '../../store'
import { COLORS } from './bedroomLayout'
import { Furniture } from './Furniture'
import { Street } from './Street'
import { Walls } from './Walls'

// The real room the PC stands in: a cozy 90s bedroom in daytime, built at
// real-world proportions around the PC, with a real 3D street outside the
// window under a sky dome, and a light haze so the distance fades like it
// does outdoors. It's only shown outside: inside the PC's own room, its walls
// would cut through that room, so there a dark backdrop surrounds it instead.

const noRaycast = () => null
/** Big enough to sit behind the street and the tree line (the camera sees 1500 units). */
const DOME_RADIUS = 1300
const HAZE = { color: '#d3e6f3', near: 260, far: 1250 }

export function Bedroom() {
  const outside = useStore((s) => s.place === 'outside')
  return (
    <>
      {outside ? <Sky /> : <Darkness />}
      {outside && (
        <group>
          <fog attach="fog" args={[HAZE.color, HAZE.near, HAZE.far]} />
          <Walls />
          <Furniture />
          <Street />
        </group>
      )}
    </>
  )
}

/** Keeps a dome centred on the camera, so it always looks infinitely far away. */
function useFollowCamera() {
  const dome = useRef<Mesh>(null)
  useFrame(({ camera }) => dome.current?.position.copy(camera.position))
  return dome
}

/** Blue sky with soft clouds near the horizon and a bright patch where the sun is. */
function Sky() {
  const dome = useFollowCamera()
  const texture = useMemo(() => makeSkyTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh ref={dome} renderOrder={-3} raycast={noRaycast}>
      <sphereGeometry args={[DOME_RADIUS, 48, 24]} />
      <meshBasicMaterial map={texture} side={BackSide} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}

/** Plain dark surroundings for the room inside the PC. */
function Darkness() {
  const dome = useFollowCamera()
  return (
    <mesh ref={dome} renderOrder={-3} raycast={noRaycast}>
      <sphereGeometry args={[95, 32, 16]} />
      <meshBasicMaterial color={COLORS.backdropInside} side={BackSide} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}

/**
 * The sky, painted for a sphere: the canvas's top row is straight up, its
 * middle row the horizon. Clouds sit in the band just above the horizon,
 * where they're seen through the window.
 */
function makeSkyTexture() {
  const W = 2048
  const H = 1024
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#3f7fc4')
  sky.addColorStop(0.35, '#6fa6dc')
  sky.addColorStop(0.5, HAZE.color)
  sky.addColorStop(0.55, '#cfdccb')
  sky.addColorStop(1, '#9fb38f')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  const sun = ctx.createRadialGradient(W * 0.62, H * 0.18, 0, W * 0.62, H * 0.18, H * 0.3)
  sun.addColorStop(0, 'rgba(255, 252, 235, 0.9)')
  sun.addColorStop(1, 'rgba(255, 252, 235, 0)')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, W, H)

  let seed = 13
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let c = 0; c < 26; c++) {
    const cx = rand() * W
    const cy = H * (0.3 + rand() * 0.17)
    const size = 0.6 + rand() * 0.9
    for (let i = 0; i < 9; i++) {
      const x = cx + (rand() - 0.5) * 150 * size
      const y = cy + (rand() - 0.5) * 22 * size
      const r = (18 + rand() * 26) * size
      const puff = ctx.createRadialGradient(x, y, 0, x, y, r)
      puff.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
      puff.addColorStop(0.7, 'rgba(255, 255, 255, 0.6)')
      puff.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = puff
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
