import { Suspense, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import { MathUtils, Shape, Vector3, type Group, type Mesh } from 'three'
import { CASE_IN, CAT, NAME_PLATE, PICK, RGB_HUB, SHROUD, WALL, inside } from './caseLayout'
import { COLORS, labelMaterial } from './palette'
import { rgbGlow } from './rgb'
import { Clickable } from '../Clickable'
import { ScreenAnchor } from '../ScreenAnchor'
import { profile } from '../../data/profile'
import { useStore } from '../../store'
import { catBubbleRef } from '../../ui/anchors'

// The PSU shroud: the box along the floor that hides the power supply and the
// cable mess. On its front: a brushed name plate (the case "badge" with your
// name and role), a window onto the PSU, a guitar-pick sticker (hobbies) and
// the RGB controller (rainbow ↔ stealth white). On top: the cat, asleep in the
// warm air, and Bolt's dock (see Robot).

const LEFT = CASE_IN.rear + WALL
const RIGHT = CASE_IN.front - WALL
const FRONT = CASE_IN.glass - 0.3
const BACK = CASE_IN.tray + 0.05

const NAME = labelMaterial('#e5e9ef')
const ROLE = labelMaterial('#8b95a3')
const PICK_TEXT = labelMaterial('#1b1e23')
const HUB_RING = rgbGlow(0.05)
const PLATE_STRIPES = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6']

export function Shroud({ live }: { live: boolean }) {
  return (
    <group>
      <mesh position={[(LEFT + RIGHT) / 2, SHROUD.top / 2, (FRONT + BACK) / 2]} receiveShadow castShadow>
        <boxGeometry args={[RIGHT - LEFT, SHROUD.top, FRONT - BACK]} />
        <meshStandardMaterial color={COLORS.steel} roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Vent slots along the top, in front of the GPU */}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[LEFT + 4 + i * 1.6, SHROUD.top + 0.01, FRONT - 2.2]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.6, 2.6]} />
          <meshStandardMaterial color={COLORS.deep} />
        </mesh>
      ))}
      <NamePlate />
      <PsuWindow />
      <Pick live={live} />
      <RgbHub live={live} />
      <Cat live={live} />
    </group>
  )
}

function NamePlate() {
  return (
    <group position={[NAME_PLATE.x, NAME_PLATE.y, FRONT + 0.05]}>
      <RoundedBox args={[14, 4.4, 0.25]} radius={0.12}>
        <meshStandardMaterial color="#2a2e35" metalness={0.85} roughness={0.28} />
      </RoundedBox>
      {PLATE_STRIPES.map((c, i) => (
        <mesh key={c} position={[-6 + i * 0.32, 0, 0.14]}>
          <planeGeometry args={[0.22, 2.8]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
      <Suspense fallback={null}>
        <Text position={[-4.4, 0.6, 0.14]} fontSize={1.05} letterSpacing={0.06} material={NAME} anchorX="left" anchorY="middle" maxWidth={10.5}>
          {profile.name.toUpperCase()}
        </Text>
        <Text position={[-4.4, -0.85, 0.14]} fontSize={0.62} letterSpacing={0.12} material={ROLE} anchorX="left" anchorY="middle" maxWidth={10.5}>
          {profile.role.toUpperCase()}
        </Text>
      </Suspense>
    </group>
  )
}

/** A smoked window onto the power supply, with its fan grille glowing faintly. */
function PsuWindow() {
  const x = -19.3
  return (
    <group position={[x, 5.5, FRONT + 0.02]}>
      <mesh>
        <planeGeometry args={[5.4, 6.6]} />
        <meshStandardMaterial color="#060709" roughness={0.1} metalness={0.5} />
      </mesh>
      {[1.3, 2.1].map((r) => (
        <mesh key={r} position={[0, 0, 0.01]}>
          <ringGeometry args={[r, r + 0.12, 40]} />
          <meshStandardMaterial color="#3b414b" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

/** Guitar-pick sticker → hobbies. */
function Pick({ live }: { live: boolean }) {
  const setInfoCard = useStore((s) => s.setInfoCard)
  const shape = useMemo(() => {
    // A rounded triangle, point down.
    const s = new Shape()
    s.moveTo(0, -1.7)
    s.bezierCurveTo(-0.6, -1.1, -1.6, 0.2, -1.5, 0.9)
    s.bezierCurveTo(-1.4, 1.6, 1.4, 1.6, 1.5, 0.9)
    s.bezierCurveTo(1.6, 0.2, 0.6, -1.1, 0, -1.7)
    return s
  }, [])
  const pick = (
    <group position={[PICK.x, PICK.y, FRONT + 0.03]} rotation-z={0.25}>
      <mesh>
        <shapeGeometry args={[shape, 24]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>
      <Suspense fallback={null}>
        <Text position={[0, 0.15, 0.02]} fontSize={1.1} material={PICK_TEXT} anchorX="center" anchorY="middle">
          ♪
        </Text>
      </Suspense>
    </group>
  )
  return live ? (
    <Clickable label="Hobbies — outside of code" onSelect={() => setInfoCard('hobbies')}>
      {pick}
    </Clickable>
  ) : (
    pick
  )
}

/** The RGB controller: a small hub with a lit button. */
function RgbHub({ live }: { live: boolean }) {
  const rgbOn = useStore((s) => s.rgbOn)
  const toggleRgb = useStore((s) => s.toggleRgb)
  const button = useRef<Mesh>(null)
  useFrame((_, delta) => {
    if (button.current) button.current.position.z = MathUtils.damp(button.current.position.z, rgbOn ? 0.45 : 0.3, 18, delta)
  })
  const hub = (
    <group position={[RGB_HUB.x, RGB_HUB.y, FRONT + 0.2]}>
      <RoundedBox args={[5.2, 3.4, 0.4]} radius={0.15}>
        <meshStandardMaterial color="#121418" roughness={0.4} metalness={0.3} />
      </RoundedBox>
      <mesh position={[-1, 0, 0.22]} material={HUB_RING}>
        <ringGeometry args={[0.75, 0.95, 32]} />
      </mesh>
      <mesh ref={button} position={[-1, 0, 0.45]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.7, 0.7, 0.3, 32]} />
        <meshStandardMaterial color="#2a2e35" metalness={0.6} roughness={0.3} />
      </mesh>
      <Suspense fallback={null}>
        <Text position={[1.3, 0.45, 0.22]} fontSize={0.45} material={ROLE} anchorX="center" anchorY="middle">
          RGB
        </Text>
        <Text position={[1.3, -0.4, 0.22]} fontSize={0.36} material={NAME} anchorX="center" anchorY="middle">
          {rgbOn ? 'RAINBOW' : 'STEALTH'}
        </Text>
      </Suspense>
    </group>
  )
  return live ? (
    <Clickable label={rgbOn ? 'RGB: switch to stealth white' : 'RGB: switch to rainbow'} onSelect={toggleRgb}>
      {hub}
    </Clickable>
  ) : (
    hub
  )
}

const CAT_FUR = '#e8954f'
const CAT_DARK = '#b8682c'
/** The cat model is built in metres-ish units; this makes her about 9 cm long. */
const CAT_SCALE = 17
const BUBBLE = new Vector3(...inside(CAT.x, SHROUD.top + 9, CAT.z))

/** Sleeping cat, curled up on the warm shroud. Breathes slowly; lifts her head when petted. */
function Cat({ live }: { live: boolean }) {
  const petCat = useStore((s) => s.petCat)
  const awake = useStore((s) => live && s.catFact !== null)
  const body = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const tail = useRef<Group>(null)

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.8) * 0.05
    if (head.current) head.current.rotation.x = MathUtils.damp(head.current.rotation.x, awake ? -0.45 : 0.15, 5, delta)
    if (tail.current) tail.current.rotation.y = Math.sin(t * (awake ? 4 : 0.8)) * (awake ? 0.35 : 0.12)
  })

  const cat = (
    <group position={[CAT.x, SHROUD.top, CAT.z]} rotation-y={0.5} scale={CAT_SCALE}>
      <mesh ref={body} position={[0, 0.12, -0.05]} scale={[0.85, 0.6, 1.25]} castShadow>
        <sphereGeometry args={[0.2, 24, 16]} />
        <meshStandardMaterial color={CAT_FUR} roughness={0.9} />
      </mesh>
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
      <group ref={tail} position={[0, 0.06, -0.25]}>
        <mesh position={[0.12, 0, 0.05]} rotation={[Math.PI / 2, 0, 0.4]} castShadow>
          <torusGeometry args={[0.16, 0.035, 8, 20, Math.PI * 0.9]} />
          <meshStandardMaterial color={CAT_DARK} roughness={0.9} />
        </mesh>
      </group>
    </group>
  )

  if (!live) return cat
  return (
    <>
      <ScreenAnchor position={BUBBLE} target={catBubbleRef} />
      <Clickable label="Pet the cat" onSelect={petCat}>
        {cat}
      </Clickable>
    </>
  )
}
