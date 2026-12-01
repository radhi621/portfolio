import { useEffect, useMemo } from 'react'
import { CanvasTexture, Vector3 } from 'three'
import { ScreenAnchor } from '../ScreenAnchor'
import { useSkyPhase, type SkyPhase } from '../../sky'
import { SHADOW_MAP_SIZE } from '../../device'
import { doorHintRef } from '../../ui/anchors'
import { FloppyDoor } from './FloppyDoor'
import { GiantMouse } from './GiantMouse'
import { CASE, DOORWAY, PRINTER, SCREEN_CENTER } from './houseLayout'
import { KeyboardPorch } from './KeyboardPorch'
import { Printer } from './Printer'
import { RetroHouse } from './RetroHouse'

// The first thing visitors see: the retro-computer house, standing on the
// ground. Outdoors, the light follows the visitor's local time (not the
// room's light switch). Clicking the floppy-disk door goes inside.

/** Lowers the house onto the ground plane (which sits just below y = -0.2). */
const BASE_Y = -0.2

const OUTDOOR: Record<SkyPhase, { hemi: number; sun: number; sunColor: string; screenGlow: number }> = {
  dawn: { hemi: 0.65, sun: 1.2, sunColor: '#ffc896', screenGlow: 1.2 },
  day: { hemi: 0.95, sun: 1.9, sunColor: '#fff4e0', screenGlow: 0.6 },
  dusk: { hemi: 0.55, sun: 1.0, sunColor: '#ffa06e', screenGlow: 1.6 },
  night: { hemi: 0.2, sun: 0.35, sunColor: '#9fb0ff', screenGlow: 3 },
}

const DOOR_HINT = new Vector3(DOORWAY.x, BASE_Y + DOORWAY.bottom + DOORWAY.height + 0.35, CASE.depth / 2 + 0.2)

export function Exterior() {
  const light = OUTDOOR[useSkyPhase()]

  return (
    <group>
      <hemisphereLight args={['#fff4e6', '#4a4f6e', light.hemi]} />
      <directionalLight
        position={[8, 12, 9]}
        intensity={light.sun}
        color={light.sunColor}
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      {/* Green spill from the CRT screen */}
      <pointLight
        position={[SCREEN_CENTER.x, BASE_Y + SCREEN_CENTER.y, SCREEN_CENTER.z + 1.5]}
        intensity={light.screenGlow}
        distance={7}
        decay={1.5}
        color="#5dff8f"
      />

      <group position-y={BASE_Y}>
        <ContactShadow position={[0.4, 0.005, 0.9]} size={[CASE.width + 4.5, CASE.depth + 5]} />
        <ContactShadow position={[PRINTER.position.x, 0.005, PRINTER.position.z - 0.3]} size={[3.6, 3.4]} />
        <RetroHouse />
        <FloppyDoor />
        <KeyboardPorch />
        <GiantMouse />
        <Printer />
      </group>

      <ScreenAnchor position={DOOR_HINT} target={doorHintRef} />
    </group>
  )
}

/**
 * Soft dark patch under an object. The ground is unlit (it follows the sky),
 * so it can't receive real shadows; this keeps things from looking pasted on.
 */
function ContactShadow({ position, size }: { position: [number, number, number]; size: [number, number] }) {
  const texture = useMemo(() => {
    const px = 128
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = px
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.5)')
    g.addColorStop(0.55, 'rgba(0,0,0,0.3)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, px, px)
    return new CanvasTexture(canvas)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position} rotation-x={-Math.PI / 2} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}
