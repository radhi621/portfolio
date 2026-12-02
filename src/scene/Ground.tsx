import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { SKY } from '../sky'

// Ground the house and room stand on: dark purple with a glowing neon grid,
// running out to the synthwave horizon. It's unlit (the room's lights don't
// affect it) and fades out towards the horizon so it blends into the sky.

/** Radius of the ground disc. Kept well inside the camera's far plane (100). */
const RADIUS = 70
/** Just below the room's floor slab (which spans y = -0.2 to 0), so they never z-fight. */
const GROUND_Y = -0.21

/** Size of one grid square, in metres. */
const GRID_CELL = 4

const noRaycast = () => null

export function Ground() {
  const fade = useMemo(() => makeFadeTexture(), [])
  const grid = useMemo(() => makeGridTexture(), [])
  useEffect(
    () => () => {
      fade.dispose()
      grid.dispose()
    },
    [fade, grid],
  )

  return (
    <mesh
      position={[0, GROUND_Y, 0]}
      rotation-x={-Math.PI / 2}
      // Purely scenery: never block hover/click raycasts.
      raycast={noRaycast}
    >
      <circleGeometry args={[RADIUS, 96]} />
      <meshBasicMaterial map={grid} alphaMap={fade} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/** One grid square: dark fill with a bright line along two edges; it tiles into the grid. */
function makeGridTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = SKY.ground
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = SKY.grid
  ctx.fillRect(0, 0, size, 4)
  ctx.fillRect(0, 0, 4, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set((RADIUS * 2) / GRID_CELL, (RADIUS * 2) / GRID_CELL)
  texture.anisotropy = 8
  return texture
}

/**
 * Radial alpha mask: solid in the middle, fading to nothing at the rim.
 * alphaMap reads the green channel, so a greyscale gradient is enough.
 */
function makeFadeTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const c = size / 2
  const gradient = ctx.createRadialGradient(c, c, 0, c, c, c)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.35, '#fff')
  gradient.addColorStop(1, '#000')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return new CanvasTexture(canvas)
}
