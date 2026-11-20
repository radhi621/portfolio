import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, type Group } from 'three'
import { Clickable } from './Clickable'
import { BOOKSHELF, BOOKSHELF_POSITION } from './layout'
import { profile, type Skill } from '../data/profile'
import { categoryColor } from '../data/skillColors'
import { useStore } from '../store'

// The bookshelf is the "Skills" spot. Each skill from profile.ts is a labelled
// book; the remaining slots get plain decorative books. Click the shelf to
// zoom in, then click a book to pull it out and see the details.

const BOARD = 0.06
/** Top surface of each shelf board, bottom to top. */
const SHELVES = [0.06, 0.76, 1.46, 2.16]
/** Fill eye-level shelves first. */
const FILL_ORDER = [2, 1, 3, 0]
const BOOKS_PER_SHELF = 7
const WOOD = '#8b5e3c'

const PLAIN_COLORS = ['#7c5a43', '#556b7d', '#8a6f4d', '#4b5563', '#7a4e5a', '#5f6b4e']

// Spine labels use a lit material (Text defaults to unlit), so they go dark
// with the room when the lights are switched off. Shared by all books, so the
// hover glow must leave it alone.
const SPINE_MATERIAL = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })
SPINE_MATERIAL.userData.keepEmissive = true

/** Which skill sits in each [shelf][slot], or null for a plain book. */
function assignSkills(): (Skill | null)[][] {
  const grid: (Skill | null)[][] = SHELVES.map(() => Array(BOOKS_PER_SHELF).fill(null))
  let i = 0
  for (const row of FILL_ORDER) {
    for (let slot = 0; slot < BOOKS_PER_SHELF && i < profile.skills.length; slot++) {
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
          <meshStandardMaterial color="#5c3d27" />
        </mesh>
        {/* Sides */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (width / 2 - BOARD / 2), height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[BOARD, height, depth]} />
            <meshStandardMaterial color={WOOD} />
          </mesh>
        ))}
        {/* Top */}
        <mesh position={[0, height - BOARD / 2, 0]} castShadow>
          <boxGeometry args={[width, BOARD, depth]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>

        {SHELVES.map((y, row) => (
          <group key={row} position={[0, y, 0]}>
            <mesh position={[0, -BOARD / 2, 0]} receiveShadow castShadow>
              <boxGeometry args={[width - BOARD * 2, BOARD, depth]} />
              <meshStandardMaterial color={WOOD} />
            </mesh>
            {GRID[row].map((skill, slot) => (
              <Book
                key={slot}
                x={-0.6 + slot * 0.17 + (row % 2) * 0.05}
                height={0.38 + ((slot * 7 + row * 3) % 5) * 0.03}
                color={skill ? categoryColor(skill.category) : PLAIN_COLORS[(slot + row * 2) % PLAIN_COLORS.length]}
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

interface BookProps {
  x: number
  height: number
  color: string
  skill: Skill | null
  interactive: boolean
}

const BOOK_WIDTH = 0.13
const BOOK_DEPTH = 0.3
const REST_Z = 0.05
const PULLED_Z = 0.2

function Book({ x, height, color, skill, interactive }: BookProps) {
  const ref = useRef<Group>(null)
  const selected = useStore((s) => skill !== null && s.selectedSkill === skill.name)
  const selectSkill = useStore((s) => s.selectSkill)

  // Slide the book out when selected.
  useFrame((_, delta) => {
    if (!ref.current) return
    const p = ref.current.position
    p.z = MathUtils.damp(p.z, selected ? PULLED_Z : REST_Z, 10, delta)
    // Lift it a little too, so the pull is visible even when viewed head-on.
    p.y = MathUtils.damp(p.y, height / 2 + 0.01 + (selected ? 0.05 : 0), 10, delta)
  })

  const book = (
    <group ref={ref} position={[x, height / 2 + 0.01, REST_Z]}>
      <mesh castShadow>
        <boxGeometry args={[BOOK_WIDTH, height, BOOK_DEPTH]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {skill && (
        // Text loads a font, so give it its own Suspense (don't blank the scene).
        <Suspense fallback={null}>
          <Text
            position={[0, 0, BOOK_DEPTH / 2 + 0.002]}
            rotation-z={Math.PI / 2}
            fontSize={Math.min(0.055, (height - 0.08) / (skill.name.length * 0.6))}
            material={SPINE_MATERIAL}
            anchorX="center"
            anchorY="middle"
          >
            {skill.name}
          </Text>
        </Suspense>
      )}
    </group>
  )

  if (!skill) return book
  return (
    <Clickable label={skill.name} onSelect={() => selectSkill(selected ? null : skill.name)} disabled={!interactive}>
      {book}
    </Clickable>
  )
}
