import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instance, Instances, Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, Vector3, type Group, type Mesh } from 'three'
import { Capacitor } from './Capacitor'
import { Clickable } from './Clickable'
import { ScreenAnchor } from './ScreenAnchor'
import {
  BEANBAG_POSITION,
  CAT_POSITION,
  FLOOR_LAMP_POSITION,
  GUITAR_POSITION,
  READING_RUG,
  SIDE_TABLE_POSITION,
} from './layout'
import { CHIP, GOLD, SOLDER } from './retro'
import { useStore } from '../store'
import { catBubbleRef } from '../ui/anchors'

// Cosy corner in the front-right of the room: a sound chip, a coin battery with
// a cat asleep on it (click to pet → fun fact), a capacitor for a side table,
// an LED floor lamp and a guitar (click → hobbies card). The LED's light lives
// in Lights.tsx.

/** Rotation that makes an object at the front-right face the overview camera. */
const FACE_CAMERA = Math.PI * 0.25

export function ReadingCorner() {
  return (
    <group>
      <SoundChip />
      <Battery />
      <Cat />
      <SideTable />
      <FloorLamp />
      <Guitar />
    </group>
  )
}

const CHIP_HEIGHT = 0.03
const CHIP_TEXT = new MeshStandardMaterial({ color: '#b9bec6' })

/** A flat chip in place of a rug, with gold legs along two sides. */
function SoundChip() {
  const { center, width, depth } = READING_RUG
  const legs = 14
  return (
    <group position={center}>
      <mesh position={[0, CHIP_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[width, CHIP_HEIGHT, depth]} />
        <meshStandardMaterial color={CHIP} roughness={0.6} />
      </mesh>
      <Instances limit={legs * 2} frustumCulled={false}>
        <boxGeometry args={[0.1, 0.02, 0.16]} />
        <meshStandardMaterial color={GOLD} metalness={0.35} roughness={0.35} />
        {[-1, 1].flatMap((side) =>
          Array.from({ length: legs }, (_, i) => (
            <Instance
              key={`${side}${i}`}
              position={[((i + 0.5) / legs - 0.5) * (width - 0.1), 0.012, side * (depth / 2 + 0.07)]}
            />
          )),
        )}
      </Instances>
      <Suspense fallback={null}>
        <Text
          position={[-0.45, CHIP_HEIGHT + 0.003, depth / 2 - 0.2]}
          rotation-x={-Math.PI / 2}
          fontSize={0.16}
          letterSpacing={0.1}
          material={CHIP_TEXT}
          anchorX="center"
          anchorY="middle"
        >
          SOUND CHIP
        </Text>
      </Suspense>
    </group>
  )
}

/** A giant coin battery (nice and warm for the cat) in its holder. */
function Battery() {
  return (
    <group position={BEANBAG_POSITION}>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 0.98, 0.3, 40]} />
        <meshStandardMaterial color="#1b1b1f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.84, 0.48, 48]} />
        <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.796, 0]} receiveShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.012, 48]} />
        <meshStandardMaterial color="#cfd4da" metalness={0.2} roughness={0.45} />
      </mesh>
      {/* Plus sign stamped on top, towards the back */}
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} position={[-0.42, 0.804, -0.3]} rotation-y={r}>
          <boxGeometry args={[0.22, 0.004, 0.05]} />
          <meshStandardMaterial color="#70757c" />
        </mesh>
      ))}
    </group>
  )
}

const CAT_FUR = '#e8964a'
/** World position the cat's speech bubble points at (ScreenAnchor uses world space). */
const BUBBLE_POSITION = CAT_POSITION.clone().add(new Vector3(0, 0.45, 0))
const CAT_DARK = '#b8682c'

/** Sleeping cat, curled up. Breathes slowly; lifts its head when petted. */
function Cat() {
  const petCat = useStore((s) => s.petCat)
  const awake = useStore((s) => s.catFact !== null)
  const body = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const tail = useRef<Group>(null)

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.8) * 0.05
    if (head.current) head.current.rotation.x = MathUtils.damp(head.current.rotation.x, awake ? -0.45 : 0.15, 5, delta)
    if (tail.current) tail.current.rotation.y = Math.sin(t * (awake ? 4 : 0.8)) * (awake ? 0.35 : 0.12)
  })

  return (
    <group position={CAT_POSITION} rotation-y={FACE_CAMERA}>
      <ScreenAnchor position={BUBBLE_POSITION} target={catBubbleRef} />
      <Clickable label="Pet the cat" onSelect={petCat}>
        {/* Loaf-shaped body */}
        <mesh ref={body} position={[0, 0.12, -0.05]} scale={[0.85, 0.6, 1.25]} castShadow>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshStandardMaterial color={CAT_FUR} roughness={0.9} />
        </mesh>
        {/* Head */}
        <group ref={head} position={[0, 0.17, 0.2]}>
          <mesh castShadow>
            <sphereGeometry args={[0.12, 20, 16]} />
            <meshStandardMaterial color={CAT_FUR} roughness={0.9} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.07, 0.1, -0.01]} rotation-z={-s * 0.3} castShadow>
              <coneGeometry args={[0.045, 0.09, 4]} />
              <meshStandardMaterial color={CAT_DARK} />
            </mesh>
          ))}
          {/* Eyes: closed lines when asleep, open dots when awake */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.045, 0.02, 0.112]} scale={awake ? [1, 1.6, 1] : [1, 0.35, 1]}>
              <circleGeometry args={[0.018, 12]} />
              <meshStandardMaterial color={awake ? '#65a30d' : '#374151'} />
            </mesh>
          ))}
          <mesh position={[0, -0.02, 0.118]}>
            <circleGeometry args={[0.012, 3]} />
            <meshStandardMaterial color="#f472b6" />
          </mesh>
        </group>
        {/* Tail curling around the side */}
        <group ref={tail} position={[0, 0.06, -0.25]}>
          <mesh position={[0.12, 0, 0.05]} rotation={[Math.PI / 2, 0, 0.4]} castShadow>
            <torusGeometry args={[0.16, 0.035, 8, 20, Math.PI * 0.9]} />
            <meshStandardMaterial color={CAT_DARK} roughness={0.9} />
          </mesh>
        </group>
      </Clickable>
    </group>
  )
}
function SideTable() {
  return (
    <group position={SIDE_TABLE_POSITION}>
      <Capacitor radius={0.32} height={0.56} color="#1d3f73" />
      {/* Open book + mug */}
      <group position={[-0.06, 0.585, 0.04]} rotation-y={0.4}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.09, 0.01, 0]} rotation-z={s * 0.12}>
            <boxGeometry args={[0.17, 0.015, 0.24]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
        ))}
      </group>
      <mesh position={[0.17, 0.63, -0.1]} castShadow>
        <cylinderGeometry args={[0.055, 0.05, 0.12, 16]} />
        <meshStandardMaterial color="#38bdf8" />
      </mesh>
    </group>
  )
}

/** A giant amber LED standing on its two legs. Its plastic glows when the room lights are off. */
function FloorLamp() {
  const glow = useStore((s) => (s.lightsOn ? 0.1 : 1.1))
  return (
    <group position={FLOOR_LAMP_POSITION}>
      {/* Legs */}
      <mesh position={[-0.07, 0.66, 0]} castShadow>
        <boxGeometry args={[0.04, 1.32, 0.04]} />
        <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
      </mesh>
      <mesh position={[0.07, 0.66, 0]} castShadow>
        <boxGeometry args={[0.04, 1.32, 0.04]} />
        <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
      </mesh>
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 0.02, 0]}>
          <cylinderGeometry args={[0.08, 0.11, 0.04, 16]} />
          <meshStandardMaterial color={SOLDER} roughness={0.4} />
        </mesh>
      ))}
      {/* Rim, body and dome of coloured plastic */}
      <mesh position={[0, 1.34, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.06, 32]} />
        <meshStandardMaterial color="#f0a43a" emissive="#ff9a1f" emissiveIntensity={glow * 0.6} transparent opacity={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.28, 32, 1, true]} />
        <meshStandardMaterial color="#f7b955" emissive="#ff9a1f" emissiveIntensity={glow} transparent opacity={0.5} roughness={0.2} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.64, 0]}>
        <sphereGeometry args={[0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f7b955" emissive="#ff9a1f" emissiveIntensity={glow} transparent opacity={0.5} roughness={0.2} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Acoustic guitar leaning on a stand. Click for the hobbies card. */
function Guitar() {
  const setInfoCard = useStore((s) => s.setInfoCard)
  return (
    <group position={GUITAR_POSITION} rotation-y={FACE_CAMERA}>
      <Clickable label="Hobbies — outside of code" onSelect={() => setInfoCard('hobbies')}>
        {/* A-frame stand */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.14, 0.18, -0.08]} rotation-z={s * 0.25}>
            <boxGeometry args={[0.025, 0.38, 0.025]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        ))}
        <group position={[0, 0.12, 0]} rotation-x={-0.22}>
          {/* Body: two overlapping flattened spheres */}
          <mesh position={[0, 0.25, 0]} scale={[1, 1.05, 0.32]} castShadow>
            <sphereGeometry args={[0.24, 24, 16]} />
            <meshStandardMaterial color="#c0702a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.55, 0]} scale={[1, 1, 0.32]} castShadow>
            <sphereGeometry args={[0.18, 24, 16]} />
            <meshStandardMaterial color="#c0702a" roughness={0.45} />
          </mesh>
          {/* Sound hole */}
          <mesh position={[0, 0.45, 0.06]}>
            <circleGeometry args={[0.065, 20]} />
            <meshStandardMaterial color="#1c1917" />
          </mesh>
          {/* Neck + headstock */}
          <mesh position={[0, 0.98, 0.02]} castShadow>
            <boxGeometry args={[0.06, 0.62, 0.035]} />
            <meshStandardMaterial color="#3f2a1d" />
          </mesh>
          <mesh position={[0, 1.34, 0.02]} castShadow>
            <boxGeometry args={[0.09, 0.14, 0.04]} />
            <meshStandardMaterial color="#1c1917" />
          </mesh>
          {/* Bridge */}
          <mesh position={[0, 0.2, 0.075]}>
            <boxGeometry args={[0.14, 0.025, 0.012]} />
            <meshStandardMaterial color="#1c1917" />
          </mesh>
        </group>
      </Clickable>
    </group>
  )
}
