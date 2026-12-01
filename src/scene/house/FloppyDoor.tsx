import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { AdditiveBlending, MathUtils, MeshStandardMaterial, type Group, type MeshBasicMaterial, type PointLight } from 'three'
import { Clickable } from '../Clickable'
import { useStore } from '../../store'
import { REDUCED_MOTION } from '../../device'
import { BEIGE, BEIGE_DARK, CASE_FRONT_Z, DOOR_SLIDE, DOORWAY } from './houseLayout'

// The front door is a giant floppy disk. Clicking it slides its metal shutter
// open, then the whole disk slides sideways into the drive-bay pocket next to
// it, revealing a warm, lit doorway. (The camera flies in meanwhile; see
// CameraRig and the store's enterHouse.) Until then the disk pulses with a
// soft green glow, so first-time visitors can tell it's the thing to click.

const DISK = { width: DOORWAY.width, height: DOORWAY.height, depth: 0.05 }
const DISK_Z = CASE_FRONT_Z + 0.045
/** The pocket the disk slides into: a raised plate held off the wall by thin side walls. */
const POCKET = {
  left: DOORWAY.x + DOORWAY.width / 2 + 0.04,
  width: 1.75,
  bottom: DOORWAY.bottom - 0.06,
  top: DOORWAY.bottom + DOORWAY.height + 0.08,
  /** Gap between the wall and the plate, where the disk travels. */
  gap: 0.11,
  plate: 0.1,
}

const SHUTTER_TRAVEL = 0.3
const SHUTTER_TIME = 0.35
const SLIDE_START = 0.3
const SLIDE_TIME = 0.65
/** Pulses per second, and the glow's strongest opacity. */
const PULSE = { rate: 0.8, max: 0.65 }

const LABEL_TEXT = new MeshStandardMaterial({ color: '#1f2937' })
LABEL_TEXT.userData.keepEmissive = true
const PLATE_TEXT = new MeshStandardMaterial({ color: '#5c5545' })
PLATE_TEXT.userData.keepEmissive = true

const ease = (x: number) => MathUtils.smoothstep(MathUtils.clamp(x, 0, 1), 0, 1)

export function FloppyDoor() {
  const entering = useStore((s) => s.entering)
  const enterHouse = useStore((s) => s.enterHouse)

  const disk = useRef<Group>(null)
  const shutter = useRef<Group>(null)
  const led = useRef<MeshBasicMaterial>(null)
  const light = useRef<PointLight>(null)
  const pulse = useRef<MeshBasicMaterial>(null)
  /** Seconds since the door started opening (0 while closed). */
  const t = useRef(0)

  useFrame(({ clock }, delta) => {
    t.current = entering ? t.current + delta : 0
    const open = ease((t.current - SLIDE_START) / SLIDE_TIME)
    if (shutter.current) shutter.current.position.x = ease(t.current / SHUTTER_TIME) * SHUTTER_TRAVEL
    if (disk.current) disk.current.position.x = DOORWAY.x + open * DOOR_SLIDE
    if (light.current) light.current.intensity = open * 4
    if (pulse.current) {
      // A steady glow instead of a pulse for visitors who asked for less motion.
      const wave = REDUCED_MOTION ? 0.6 : (Math.sin(clock.elapsedTime * Math.PI * 2 * PULSE.rate) + 1) / 2
      // Fades out quickly once the disk starts moving.
      pulse.current.opacity = wave * PULSE.max * (1 - ease(t.current / 0.25))
    }
    // Drive activity light: flickers while the disk "loads".
    if (led.current) {
      const busy = entering && Math.sin(clock.elapsedTime * 40) > 0
      led.current.color.set(busy ? '#fbbf24' : '#4ade80')
    }
  })

  const plateZ = CASE_FRONT_Z + POCKET.gap + POCKET.plate / 2
  const pocketMidX = POCKET.left + POCKET.width / 2
  const pocketH = POCKET.top - POCKET.bottom
  const pocketMidY = (POCKET.top + POCKET.bottom) / 2
  const wallZ = CASE_FRONT_Z + POCKET.gap / 2

  return (
    <group>
      {/* Lit doorway behind the disk */}
      <mesh position={[DOORWAY.x, DOORWAY.bottom + DOORWAY.height / 2, CASE_FRONT_Z + 0.006]}>
        <planeGeometry args={[DOORWAY.width, DOORWAY.height]} />
        <meshBasicMaterial color="#ffd9a3" toneMapped={false} />
      </mesh>
      <pointLight
        ref={light}
        position={[DOORWAY.x, DOORWAY.bottom + 1.2, CASE_FRONT_Z + 0.6]}
        intensity={0}
        distance={5}
        decay={1.5}
        color="#ffd9a3"
      />

      {/* Door frame: left jamb and lintel (the right side is the pocket) */}
      <mesh position={[DOORWAY.x - DOORWAY.width / 2 - 0.07, DOORWAY.bottom + DOORWAY.height / 2, CASE_FRONT_Z + 0.07]}>
        <boxGeometry args={[0.14, DOORWAY.height + 0.1, 0.14]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>
      <mesh
        position={[
          (DOORWAY.x - DOORWAY.width / 2 - 0.14 + POCKET.left) / 2,
          DOORWAY.bottom + DOORWAY.height + 0.1,
          CASE_FRONT_Z + 0.07,
        ]}
      >
        <boxGeometry args={[POCKET.left - (DOORWAY.x - DOORWAY.width / 2 - 0.14), 0.14, 0.14]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>

      {/* Drive-bay pocket: front plate + top, bottom and right walls */}
      <mesh position={[pocketMidX, pocketMidY, plateZ]} castShadow receiveShadow>
        <boxGeometry args={[POCKET.width, pocketH, POCKET.plate]} />
        <meshStandardMaterial color={BEIGE} roughness={0.8} />
      </mesh>
      {[POCKET.top - 0.03, POCKET.bottom + 0.03].map((y) => (
        <mesh key={y} position={[pocketMidX, y, wallZ]}>
          <boxGeometry args={[POCKET.width, 0.06, POCKET.gap]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      ))}
      <mesh position={[POCKET.left + POCKET.width - 0.03, pocketMidY, wallZ]}>
        <boxGeometry args={[0.06, pocketH, POCKET.gap]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>

      {/* Plate details: drive slot, label, activity light, eject button */}
      <group position={[pocketMidX, 0, plateZ + POCKET.plate / 2 + 0.003]}>
        <mesh position={[-0.05, POCKET.top - 0.45, 0]}>
          <planeGeometry args={[1.25, 0.07]} />
          <meshStandardMaterial color="#2a2722" />
        </mesh>
        <Suspense fallback={null}>
          <Text
            position={[-0.67, POCKET.top - 0.7, 0.002]}
            fontSize={0.09}
            letterSpacing={0.1}
            material={PLATE_TEXT}
            anchorX="left"
            anchorY="middle"
          >
            DRIVE A:
          </Text>
        </Suspense>
        <mesh position={[0.35, POCKET.top - 0.7, 0.01]}>
          <boxGeometry args={[0.12, 0.05, 0.02]} />
          <meshBasicMaterial ref={led} color="#4ade80" toneMapped={false} />
        </mesh>
        <mesh position={[0.6, POCKET.top - 0.7, 0.02]}>
          <boxGeometry args={[0.22, 0.12, 0.05]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      </group>

      {/* The disk itself */}
      <Clickable label="Insert the disk to come in 💾" onSelect={enterHouse} disabled={entering}>
        <group ref={disk} position={[DOORWAY.x, DOORWAY.bottom + DISK.height / 2, DISK_Z]}>
          <mesh castShadow>
            <boxGeometry args={[DISK.width, DISK.height, DISK.depth]} />
            <meshStandardMaterial color="#232b3d" roughness={0.5} />
          </mesh>

          {/* Magnetic media, seen when the shutter slides aside */}
          <mesh position={[-0.05, 0.62, DISK.depth / 2 + 0.002]}>
            <planeGeometry args={[0.2, 0.5]} />
            <meshStandardMaterial color="#4a3826" />
          </mesh>
          {/* Metal shutter */}
          <group ref={shutter}>
            <mesh position={[-0.05, 0.64, DISK.depth / 2 + 0.008]}>
              <boxGeometry args={[0.62, 0.72, 0.012]} />
              <meshStandardMaterial color="#c7cdd6" metalness={0.25} roughness={0.4} />
            </mesh>
          </group>

          {/* Label */}
          <mesh position={[0, -0.33, DISK.depth / 2 + 0.003]}>
            <planeGeometry args={[0.95, 0.95]} />
            <meshStandardMaterial color="#f5efe0" />
          </mesh>
          <mesh position={[0, 0.08, DISK.depth / 2 + 0.004]}>
            <planeGeometry args={[0.95, 0.1]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
          <Suspense fallback={null}>
            <Text
              position={[0, -0.25, DISK.depth / 2 + 0.006]}
              fontSize={0.12}
              lineHeight={1.15}
              textAlign="center"
              material={LABEL_TEXT}
              anchorX="center"
              anchorY="middle"
            >
              {'INSERT\nTO ENTER'}
            </Text>
            <Text
              position={[0, -0.62, DISK.depth / 2 + 0.006]}
              fontSize={0.06}
              material={LABEL_TEXT}
              anchorX="center"
              anchorY="middle"
            >
              portfolio.exe
            </Text>
          </Suspense>

          {/* Pulsing glow over the whole front (unlit, so the hover highlight leaves it alone) */}
          <mesh position={[0, 0, DISK.depth / 2 + 0.018]}>
            <planeGeometry args={[DISK.width, DISK.height]} />
            <meshBasicMaterial
              ref={pulse}
              color="#5dff8f"
              transparent
              opacity={0}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* Write-protect hole */}
          <mesh position={[-0.43, -0.9, DISK.depth / 2 + 0.002]}>
            <planeGeometry args={[0.11, 0.11]} />
            <meshStandardMaterial color="#0b0c12" />
          </mesh>
        </group>
      </Clickable>
    </group>
  )
}
