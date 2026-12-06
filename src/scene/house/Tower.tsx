import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import { TEXT_FONT } from '../fonts'
import {
  AdditiveBlending,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type PointLight,
} from 'three'
import { CM, FEET, TOWER, USB_PORT } from './deskLayout'
import { Clickable } from '../Clickable'
import { CASE_IN, WALL } from '../pc/caseLayout'
import { Internals } from '../pc/Internals'
import { COLORS, labelMaterial } from '../pc/palette'
import { rgbGlow } from '../pc/rgb'
import { useStore } from '../../store'
import { REDUCED_MOTION } from '../../device'

// The PC on the desk: a real-size mid-tower (about 47 × 51 × 24 cm). Matte
// black steel, a perforated front with the intake fans' RGB showing through,
// a frameless tempered-glass side (the parts inside are the very same ones
// you explore once you're in), and a top I/O panel with a USB stick labelled
// BOOT plugged in. Click the stick to boot into the PC.
// Built in case-local centimetres (pc/caseLayout), then turned and scaled.

const LENGTH = CASE_IN.front - CASE_IN.rear
const DEPTH = CASE_IN.glass - CASE_IN.tray
const MID_Z = (CASE_IN.glass + CASE_IN.tray) / 2
const TOP = CASE_IN.top

const STEEL = { color: COLORS.steel, roughness: 0.42, metalness: 0.45 }

export function Tower() {
  return (
    <group position={[TOWER.x, (WALL + FEET) * CM, TOWER.z]} rotation-y={-Math.PI / 2} scale={CM}>
      <Internals live={false} />
      <Shell />
      <FrontPanel />
      <GlassPanel />
      <TopIo />
      <UsbStick />
    </group>
  )
}

function Shell() {
  return (
    <group>
      {/* Solid side (behind the motherboard tray) */}
      <mesh position={[0, TOP / 2, CASE_IN.tray - WALL / 2]} castShadow receiveShadow>
        <boxGeometry args={[LENGTH + WALL * 2, TOP + WALL * 2, WALL]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      {/* Floor and rear wall */}
      <mesh position={[0, -WALL / 2, MID_Z]} castShadow receiveShadow>
        <boxGeometry args={[LENGTH + WALL * 2, WALL, DEPTH]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[CASE_IN.rear - WALL / 2, TOP / 2, MID_Z]} castShadow>
        <boxGeometry args={[WALL, TOP, DEPTH]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      {/* Feet */}
      {[
        [CASE_IN.rear + 4, CASE_IN.tray + 3],
        [CASE_IN.rear + 4, CASE_IN.glass - 3],
        [CASE_IN.front - 4, CASE_IN.tray + 3],
        [CASE_IN.front - 4, CASE_IN.glass - 3],
      ].map(([x, z]) => (
        <RoundedBox key={`${x}${z}`} args={[6, FEET, 3.4]} radius={0.4} position={[x, -WALL - FEET / 2, z]}>
          <meshStandardMaterial color="#0d0e11" roughness={0.8} />
        </RoundedBox>
      ))}
      {/* Thin aluminium edge round the glass side */}
      {[
        { pos: [0, TOP + WALL / 2, CASE_IN.glass + WALL / 2], size: [LENGTH + WALL * 2, WALL, WALL] },
        { pos: [0, -WALL / 2, CASE_IN.glass + WALL / 2], size: [LENGTH + WALL * 2, WALL, WALL] },
        { pos: [CASE_IN.rear - WALL / 2, TOP / 2, CASE_IN.glass + WALL / 2], size: [WALL, TOP, WALL] },
      ].map((bar, i) => (
        <mesh key={i} position={bar.pos as [number, number, number]}>
          <boxGeometry args={bar.size as [number, number, number]} />
          <meshStandardMaterial color="#2a2e35" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const FRONT_STRIP = rgbGlow(0.02)

/** Perforated front panel: you can see the intake fans' RGB through the holes. */
function FrontPanel() {
  const holes = useMemo(() => makePerforation(DEPTH + WALL * 2, TOP + WALL * 2), [])
  useEffect(() => () => holes.dispose(), [holes])
  const x = CASE_IN.front + WALL + 0.4
  return (
    <group>
      <mesh position={[x, TOP / 2, MID_Z + WALL / 2]} rotation-y={Math.PI / 2} castShadow>
        <planeGeometry args={[DEPTH + WALL * 2, TOP + WALL * 2]} />
        <meshStandardMaterial map={holes} transparent alphaTest={0.5} side={2} {...STEEL} />
      </mesh>
      {/* Frame round the mesh, and a vertical light strip down the glass-side edge */}
      {[
        { pos: [x - 0.4, TOP + WALL / 2, MID_Z + WALL / 2], size: [1.4, WALL, DEPTH + WALL * 2] },
        { pos: [x - 0.4, -WALL / 2, MID_Z + WALL / 2], size: [1.4, WALL, DEPTH + WALL * 2] },
        { pos: [x - 0.4, TOP / 2, CASE_IN.tray - WALL / 2], size: [1.4, TOP, WALL] },
        { pos: [x - 0.4, TOP / 2, CASE_IN.glass + WALL / 2], size: [1.4, TOP, WALL] },
      ].map((bar, i) => (
        <mesh key={i} position={bar.pos as [number, number, number]} castShadow>
          <boxGeometry args={bar.size as [number, number, number]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      ))}
      <mesh position={[x + 0.05, TOP / 2, CASE_IN.glass - 0.6]} rotation-y={Math.PI / 2} material={FRONT_STRIP}>
        <planeGeometry args={[0.35, TOP - 4]} />
      </mesh>
    </group>
  )
}

/** Frameless tempered glass with a black screen-printed border. */
function GlassPanel() {
  const z = CASE_IN.glass + WALL / 2
  const border = 1.4
  return (
    <group>
      <mesh position={[0, TOP / 2, z]}>
        <planeGeometry args={[LENGTH, TOP]} />
        <meshStandardMaterial color="#a9bcd4" transparent opacity={0.1} roughness={0.04} metalness={0.7} depthWrite={false} />
      </mesh>
      {[
        { pos: [0, TOP - border / 2], size: [LENGTH, border] },
        { pos: [0, border / 2], size: [LENGTH, border] },
        { pos: [CASE_IN.rear + border / 2, TOP / 2], size: [border, TOP] },
        { pos: [CASE_IN.front - border / 2, TOP / 2], size: [border, TOP] },
      ].map(({ pos, size }, i) => (
        <mesh key={i} position={[pos[0], pos[1], z + 0.01]}>
          <planeGeometry args={size as [number, number]} />
          <meshStandardMaterial color="#060708" roughness={0.1} metalness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const POWER_RING = rgbGlow(0.3)

/** Roof with a vent over the radiator, and the front I/O: power button, USB-C, USB-A ×2, audio. */
function TopIo() {
  const vent = useMemo(() => makePerforation(39, 12), [])
  useEffect(() => () => vent.dispose(), [vent])
  const y = TOP + WALL
  return (
    <group>
      <mesh position={[0, TOP + WALL / 2, MID_Z]} castShadow receiveShadow>
        <boxGeometry args={[LENGTH + WALL * 2, WALL, DEPTH]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, y + 0.01, -4.5]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[39, 12]} />
        <meshStandardMaterial map={vent} transparent alphaTest={0.5} {...STEEL} />
      </mesh>

      {/* I/O strip near the front edge */}
      <group position={[USB_PORT.x, y + 0.02, 0]}>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.5]}>
          <planeGeometry args={[3.2, 15]} />
          <meshStandardMaterial color="#0f1114" roughness={0.6} />
        </mesh>
        {/* Power button with a lit ring */}
        <mesh position={[0, 0.25, -5]}>
          <cylinderGeometry args={[0.95, 0.95, 0.5, 32]} />
          <meshStandardMaterial color="#2a2e35" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.03, -5]} rotation-x={-Math.PI / 2} material={POWER_RING}>
          <ringGeometry args={[1, 1.25, 32]} />
        </mesh>
        {/* USB-C, two USB-A (the stick is in the second), audio */}
        <Port z={-2.2} w={0.9} h={0.35} />
        <Port z={0.2} w={1.4} h={0.55} />
        <Port z={USB_PORT.z} w={1.4} h={0.55} />
        <mesh position={[0, 0.02, 4.6]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.35, 16]} />
          <meshStandardMaterial color="#050607" />
        </mesh>
      </group>
    </group>
  )
}

function Port({ z, w, h }: { z: number; w: number; h: number }) {
  return (
    <mesh position={[0, 0.02, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[h, w]} />
      <meshStandardMaterial color="#050607" />
    </mesh>
  )
}

// --- The boot stick ----------------------------------------------------------

const STICK = { width: 1.8, thickness: 0.9, length: 5.2 }
const PULSE = { rate: 0.8 }
const STICK_LABEL = labelMaterial('#0b0c0f')

/** A USB flash drive labelled BOOT: pulses green until clicked, then its light flickers as it boots. */
function UsbStick() {
  const entering = useStore((s) => s.entering)
  const enterHouse = useStore((s) => s.enterHouse)
  const body = useRef<MeshStandardMaterial>(null)
  const led = useRef<MeshBasicMaterial>(null)
  const halo = useRef<MeshBasicMaterial>(null)
  const light = useRef<PointLight>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // A steady glow instead of a pulse for visitors who asked for less motion.
    const wave = REDUCED_MOTION ? 0.6 : (Math.sin(t * Math.PI * 2 * PULSE.rate) + 1) / 2
    const glow = entering ? 0 : wave
    if (body.current) body.current.emissiveIntensity = 0.15 + glow * 0.55
    if (halo.current) halo.current.opacity = glow * 0.55
    if (light.current) light.current.intensity = glow * 0.6
    if (led.current) led.current.color.set(entering && Math.sin(t * 40) > 0 ? '#7dd3fc' : entering ? '#0b2a3a' : '#4ade80')
  })

  const base = TOP + WALL
  return (
    <group position={[USB_PORT.x, base, USB_PORT.z]}>
      <Clickable label="Boot from the USB stick to go inside" onSelect={enterHouse} disabled={entering}>
        <group position={[0, STICK.length / 2 + 0.3, 0]}>
          {/* Metal collar where it meets the port */}
          <mesh position={[0, -STICK.length / 2 - 0.15, 0]}>
            <boxGeometry args={[STICK.thickness * 0.75, 0.3, STICK.width * 0.75]} />
            <meshStandardMaterial color="#b8bec7" metalness={0.8} roughness={0.25} />
          </mesh>
          <RoundedBox args={[STICK.thickness, STICK.length, STICK.width]} radius={0.3} castShadow>
            <meshStandardMaterial
              ref={body}
              color="#14532d"
              emissive="#22c55e"
              emissiveIntensity={0.4}
              roughness={0.35}
              userData={{ keepEmissive: true }}
            />
          </RoundedBox>
          {/* Keyring loop and the activity light */}
          <mesh position={[0, STICK.length / 2 - 0.4, 0]} rotation-y={Math.PI / 2}>
            <ringGeometry args={[0.25, 0.42, 20]} />
            <meshStandardMaterial color="#050607" side={2} />
          </mesh>
          <mesh position={[STICK.thickness / 2 + 0.01, STICK.length / 2 - 1.1, 0]} rotation-y={Math.PI / 2}>
            <circleGeometry args={[0.16, 12]} />
            <meshBasicMaterial ref={led} color="#4ade80" toneMapped={false} />
          </mesh>
          {/* "BOOT" label down the front face */}
          <group position={[STICK.thickness / 2 + 0.02, -0.4, 0]} rotation-y={Math.PI / 2}>
            <mesh>
              <planeGeometry args={[STICK.width - 0.3, 3]} />
              <meshStandardMaterial color="#e9ecf0" roughness={0.7} />
            </mesh>
            <Suspense fallback={null}>
              <Text font={TEXT_FONT}
                position={[0, 0, 0.01]}
                rotation-z={Math.PI / 2}
                fontSize={0.75}
                letterSpacing={0.12}
                material={STICK_LABEL}
                anchorX="center"
                anchorY="middle"
              >
                BOOT
              </Text>
            </Suspense>
          </group>
        </group>
      </Clickable>
      {/* Soft halo behind the stick (as seen from the visitor) so it's easy to spot across the desk */}
      <mesh position={[-1.2, STICK.length / 2 + 0.3, -1.2]} rotation-y={Math.PI / 4} raycast={() => null}>
        <circleGeometry args={[4.2, 32]} />
        <meshBasicMaterial
          ref={halo}
          color="#5dff8f"
          transparent
          opacity={0}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[3, STICK.length / 2, 0]} color="#5dff8f" intensity={0} distance={12} decay={2} />
    </group>
  )
}

/** Perforated steel with see-through holes (alpha), 8 mm pitch in the given size (cm). */
function makePerforation(width: number, height: number) {
  const tile = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = tile
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, tile, tile)
  ctx.globalCompositeOperation = 'destination-out'
  for (const [x, y] of [
    [tile / 4, tile / 4],
    [(tile * 3) / 4, (tile * 3) / 4],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, tile * 0.19, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(width / 0.8, height / 0.8)
  texture.anisotropy = 8
  return texture
}
