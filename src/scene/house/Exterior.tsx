import { useEffect, useMemo } from 'react'
import { CanvasTexture, Vector3 } from 'three'
import { ScreenAnchor } from '../ScreenAnchor'
import { SHADOW_MAP_SIZE } from '../../device'
import { doorHintRef } from '../../ui/anchors'
import { RgbDriver } from '../pc/rgb'
import { CASE_IN } from '../pc/caseLayout'
import { BASE_Y, CM, MONITOR, PRINTER, SCREEN_CENTER, TOWER, USB_PORT, fromCase } from './deskLayout'
import { Monitor } from './Monitor'
import { DeskMat, Keyboard, Mouse } from './Peripherals'
import { Printer } from './Printer'
import { Tower } from './Tower'

// The first thing visitors see: a modern PC setup at real size on the desk
// of a sunny bedroom (scene/bedroom): a mid-tower with a glass side, a 27"
// monitor, keyboard, mouse and a compact printer. Soft daylight fills the
// room, a key light comes from the front and sunshine from the window
// behind. Clicking the BOOT USB stick on top of the tower goes inside.

/** Where the "click the USB stick" bubble points: just above the stick. */
const USB_HINT = fromCase(USB_PORT.x, CASE_IN.top + 9, USB_PORT.z).add(new Vector3(0, BASE_Y, 0))

export function Exterior() {
  return (
    <group>
      <RgbDriver />
      <hemisphereLight args={['#fff8ec', '#9a7a5a', 0.85]} />
      <directionalLight
        position={[4, 14, 12]}
        intensity={1.25}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-14}
        shadow-camera-right={16}
        shadow-camera-top={12}
        shadow-camera-bottom={-10}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
      />
      {/* Sunshine from the window behind the desk */}
      <directionalLight position={[-6, 20, -14]} intensity={0.6} color="#ffe8c0" />
      {/* Faint glow from the monitor onto the desk */}
      <pointLight
        position={[SCREEN_CENTER.x, BASE_Y + SCREEN_CENTER.y, SCREEN_CENTER.z + 1.2]}
        intensity={0.5}
        distance={6}
        decay={1.6}
        color="#b9e6ff"
      />

      <group position-y={BASE_Y}>
        <ContactShadow position={[TOWER.x, 0.005, TOWER.z]} size={[TOWER.width * CM + 2, TOWER.depth * CM + 2]} />
        <ContactShadow position={[MONITOR.x, 0.005, MONITOR.z - 1]} size={[5, 3.4]} />
        <ContactShadow position={[PRINTER.position.x, 0.005, PRINTER.position.z]} size={[6, 4.6]} />
        <Tower />
        <Monitor />
        <DeskMat />
        <Keyboard />
        <Mouse />
        <Printer />
      </group>

      <ScreenAnchor position={USB_HINT} target={doorHintRef} />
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
