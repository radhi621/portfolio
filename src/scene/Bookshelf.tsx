import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, type Group } from 'three'
import { Clickable } from './Clickable'
import { BOOKSHELF, BOOKSHELF_POSITION } from './layout'
import { BEIGE_DARK, CHIP, GOLD } from './retro'
import { profile, type Skill } from '../data/profile'
import { categoryColor } from '../data/skillColors'
import { useStore } from '../store'

// The memory rack is the "Skills" spot. Each skill from profile.ts is a
// labelled RAM stick; the remaining slots get plain green ones. Click the rack
// to zoom in, then click a stick to pull it out and see the details. (It
// started out as a bookshelf, so the store and layout still call it that.)

const BOARD = 0.06
/** Top surface of each shelf board, bottom to top. */
const SHELVES = [0.06, 0.76, 1.46, 2.16]
/** Fill eye-level shelves first. */
const FILL_ORDER = [2, 1, 3, 0]
const STICKS_PER_SHELF = 7
const METAL = BEIGE_DARK

const PLAIN_COLORS = ['#1f6b48', '#1a5c3d', '#25724f']

// Labels use a lit material (Text defaults to unlit), so they go dark with the
// room when the lights are switched off. Shared by all sticks, so the hover
// glow must leave it alone.
const LABEL_MATERIAL = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })
LABEL_MATERIAL.userData.keepEmissive = true

/** Which skill sits in each [shelf][slot], or null for a plain stick. */
function assignSkills(): (Skill | null)[][] {
  const grid: (Skill | null)[][] = SHELVES.map(() => Array(STICKS_PER_SHELF).fill(null))
  let i = 0
  for (const row of FILL_ORDER) {
    for (let slot = 0; slot < STICKS_PER_SHELF && i < profile.skills.length; slot++) {
      grid[row][slot] = profile.skills[i++]
    }
  }
  return grid
}
const GRID = assignSkills()

export function Bookshelf() {
  const focus = useStore((s) => s.focus)
  const focusOn = useStore((s) => s.focusOn)
  const focused = focus === 'bookshelf'
  const { width, height, depth } = BOOKSHELF

  return (
    <group position={BOOKSHELF_POSITION} rotation-y={Math.PI / 2}>
      <Clickable label="Browse skills" onSelect={() => focusOn('bookshelf')} disabled={focused}>
        {/* Back panel */}
        <mesh position={[0, height / 2, -depth / 2 + 0.02]} receiveShadow>
          <boxGeometry args={[width, height, 0.04]} />
          <meshStandardMaterial color="#0d4630" roughness={0.6} />
        </mesh>
        {/* Sides */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (width / 2 - BOARD / 2), height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[BOARD, height, depth]} />
            <meshStandardMaterial color={METAL} roughness={0.7} />
          </mesh>
        ))}
        {/* Top */}
        <mesh position={[0, height - BOARD / 2, 0]} castShadow>
          <boxGeometry args={[width, BOARD, depth]} />
          <meshStandardMaterial color={METAL} roughness={0.7} />
        </mesh>

        {SHELVES.map((y, row) => (
          <group key={row} position={[0, y, 0]}>
            <mesh position={[0, -BOARD / 2, 0]} receiveShadow castShadow>
              <boxGeometry args={[width - BOARD * 2, BOARD, depth]} />
              <meshStandardMaterial color={METAL} roughness={0.7} />
            </mesh>
            {GRID[row].map((skill, slot) => (
              <Stick
                key={slot}
                x={-0.57 + slot * 0.19}
                color={skill ? categoryColor(skill.category) : PLAIN_COLORS[(slot + row) % PLAIN_COLORS.length]}
                skill={skill}
                interactive={focused}
              />
            ))}
          </group>
        ))}
      </Clickable>
    </group>
  )
}

interface StickProps {
  x: number
  color: string
  skill: Skill | null
  interactive: boolean
}

const STICK = { width: 0.13, height: 0.5, depth: 0.3 }
const SOCKET_HEIGHT = 0.05
const FRONT = STICK.depth / 2
const REST_Z = 0.05
const PULLED_Z = 0.2

function Stick({ x, color, skill, interactive }: StickProps) {
  const ref = useRef<Group>(null)
  const selected = useStore((s) => skill !== null && s.selectedSkill === skill.name)
  const selectSkill = useStore((s) => s.selectSkill)

  // Slide the stick out when selected.
  useFrame((_, delta) => {
    if (!ref.current) return
    const p = ref.current.position
    p.z = MathUtils.damp(p.z, selected ? PULLED_Z : REST_Z, 10, delta)
    // Lift it a little too, so the pull is visible even when viewed head-on.
    p.y = MathUtils.damp(p.y, STICK.height / 2 + 0.01 + (selected ? 0.05 : 0), 10, delta)
  })

  const stick = (
    <group ref={ref} position={[x, STICK.height / 2 + 0.01, REST_Z]}>
      <mesh castShadow>
        <boxGeometry args={[STICK.width, STICK.height, STICK.depth]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      {/* Gold contacts along the bottom edge */}
      <mesh position={[0, -STICK.height / 2 + 0.065, FRONT + 0.002]}>
        <boxGeometry args={[STICK.width - 0.02, 0.03, 0.006]} />
        <meshStandardMaterial color={GOLD} metalness={0.35} roughness={0.35} />
      </mesh>
      {skill ? (
        // Text loads a font, so give it its own Suspense (don't blank the scene).
        <Suspense fallback={null}>
          <Text
            position={[0, 0.04, FRONT + 0.002]}
            rotation-z={Math.PI / 2}
            fontSize={Math.min(0.055, (STICK.height - 0.14) / (skill.name.length * 0.6))}
            material={LABEL_MATERIAL}
            anchorX="center"
            anchorY="middle"
          >
            {skill.name}
          </Text>
        </Suspense>
      ) : (
        // Memory chips on the plain sticks
        [0.16, 0.03, -0.1].map((y) => (
          <mesh key={y} position={[0, y, FRONT + 0.004]}>
            <boxGeometry args={[0.08, 0.09, 0.012]} />
            <meshStandardMaterial color={CHIP} roughness={0.6} />
          </mesh>
        ))
      )}
    </group>
  )

  return (
    <>
      {/* Socket the stick stands in */}
      <mesh position={[x, SOCKET_HEIGHT / 2, REST_Z]}>
        <boxGeometry args={[STICK.width + 0.025, SOCKET_HEIGHT, STICK.depth + 0.04]} />
        <meshStandardMaterial color={CHIP} roughness={0.6} />
      </mesh>
      {skill ? (
        <Clickable
          label={skill.name}
          onSelect={() => selectSkill(selected ? null : skill.name)}
          disabled={!interactive}
        >
          {stick}
        </Clickable>
      ) : (
        stick
      )}
    </>
  )
}
