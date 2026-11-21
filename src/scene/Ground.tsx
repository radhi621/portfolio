import { useEffect, useMemo } from 'react'
import { CanvasTexture } from 'three'
import { SKY, useSkyPhase } from '../sky'

// Ground the room sits on, so the world has a floor instead of sky all the
// way down. It's outdoors, so its colour follows the time of day (SKY[phase]
// .ground), like the CSS sky, and the room's lights (which follow the wall
// switch) don't affect it. It fades out towards the horizon so it blends into
// the sky behind the canvas.

/** Radius of the ground disc. Kept well inside the camera's far plane (100). */
const RADIUS = 70
/** Just below the room's floor slab (which spans y = -0.2 to 0), so they never z-fight. */
const GROUND_Y = -0.21

const noRaycast = () => null

export function Ground() {
  const phase = useSkyPhase()
  const fade = useMemo(() => makeFadeTexture(), [])
  useEffect(() => () => fade.dispose(), [fade])

  return (
    <mesh
      position={[0, GROUND_Y, 0]}
      rotation-x={-Math.PI / 2}
      // Purely scenery: never block hover/click raycasts.
      raycast={noRaycast}
    >
      <circleGeometry args={[RADIUS, 96]} />
      <meshBasicMaterial color={SKY[phase].ground} alphaMap={fade} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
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
