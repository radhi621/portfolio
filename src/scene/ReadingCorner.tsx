import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3, type Group, type Mesh } from 'three'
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
import { useStore } from '../store'
import { catBubbleRef } from '../ui/anchors'

// Cosy corner in the front-right of the room: rug, beanbag with a sleeping
// cat (click to pet → fun fact), side table, floor lamp and a guitar
// (click → hobbies card). The floor lamp's light lives in Lights.tsx.

/** Rotation that makes an object at the front-right face the overview camera. */
const FACE_CAMERA = Math.PI * 0.25

export function ReadingCorner() {
  return (
    <group>
      <ReadingRug />
      <Beanbag />
      <Cat />
      <SideTable />
      <FloorLamp />
      <Guitar />
    </group>
  )
}

function ReadingRug() {
  const { center, width, depth } = READING_RUG
  return (
    <group position={[center.x, 0.011, center.z]} rotation-x={-Math.PI / 2}>
      <mesh receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#9a4a35" />
      </mesh>
      {[-0.6, 0, 0.6].map((y) => (
        <mesh key={y} position={[0, y, 0.001]}>
          <planeGeometry args={[width - 0.3, 0.08]} />
          <meshStandardMaterial color="#e9c46a" />
        </mesh>
      ))}
    </group>
  )
}

function Beanbag() {
  return (
    <group position={BEANBAG_POSITION}>
      <mesh position={[0, 0.42, 0]} scale={[1, 0.55, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.78, 32, 24]} />
        <meshStandardMaterial color="#2f6f8f" roughness={0.95} />
      </mesh>
      {/* Back rest bulge */}
      <mesh position={[0.25, 0.62, -0.32]} scale={[1, 0.8, 0.7]} castShadow>
        <sphereGeometry args={[0.5, 24, 16]} />
        <meshStandardMaterial color="#2a6582" roughness={0.95} />
      </mesh>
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
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.04, 28]} />
        <meshStandardMaterial color="#6b4f3a" />
      </mesh>
      <mesh position={[0, 0.27, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.52, 10]} />
        <meshStandardMaterial color="#3f2f24" />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.03, 20]} />
        <meshStandardMaterial color="#3f2f24" />
      </mesh>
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

function FloorLamp() {
  return (
    <group position={FLOOR_LAMP_POSITION}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.04, 24]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 1.56, 8]} />
        <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 0.3, 24, 1, true]} />
        <meshStandardMaterial color="#fef3c7" side={2} roughness={0.9} />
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
