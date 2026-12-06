import { Suspense, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import { TEXT_FONT } from '../fonts'
import { MathUtils, Matrix4, Quaternion, Vector3, type Group } from 'three'
import { BOARD, PULLED_STICK, RAM } from './caseLayout'
import { COLORS, labelMaterial } from './palette'
import { rgbGlow } from './rgb'
import { Clickable } from '../Clickable'
import { profile, type Skill } from '../../data/profile'
import { categoryColor, skillCategories } from '../../data/skillColors'
import { useStore } from '../../store'

// The four RAM sticks are the Skills. Each stick holds one skill category; its
// memory chips are the skills. From the overview, click the RAM to zoom in;
// then click a stick to pull it out of its slot: it turns to face you and its
// chips become clickable, each opening that skill in the side panel.

/** Stick size: length × height (sticking out of the slot) × thickness, in cm. */
const STICK = { length: RAM.length, height: RAM.height, thickness: RAM.thickness }
const SLOT_TOP = BOARD.z + 0.08 + 0.8
const PULLED = new Vector3(PULLED_STICK.x, PULLED_STICK.y, PULLED_STICK.z)
const CHIPS = { cols: 4, rows: 2, width: 2.75, height: 0.95, gap: 0.15 }

const LABEL = labelMaterial('#f1f5f9')
const CATEGORY_LABEL = labelMaterial('#9aa4b2')

interface StickData {
  category: string
  skills: Skill[]
}

/** One stick per category (up to four); any further categories share the last stick. */
function assignSticks(): StickData[] {
  const sticks: StickData[] = skillCategories.slice(0, RAM.x.length).map((category) => ({ category, skills: [] }))
  for (const skill of profile.skills) {
    const i = Math.min(skillCategories.indexOf(skill.category), RAM.x.length - 1)
    sticks[i].skills.push(skill)
  }
  // Empty slots still get a stick, just without labels.
  while (sticks.length < RAM.x.length) sticks.push({ category: '', skills: [] })
  return sticks.map((s) => ({ ...s, skills: s.skills.slice(0, CHIPS.cols * CHIPS.rows) }))
}
const STICKS = assignSticks()

// Installed, the stick stands upright in its slot: its length runs up the
// board, its height sticks out towards the glass and its chip face looks
// towards the front of the case. Pulled out, it lies flat facing the visitor.
const INSTALLED = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0)),
)
const PULLED_TURN = new Quaternion()

export function Memory({ live }: { live: boolean }) {
  const focused = useStore((s) => s.focus === 'memory')
  const focusOn = useStore((s) => s.focusOn)

  const sticks = STICKS.map((data, i) => <Stick key={i} index={i} data={data} live={live} focused={focused} />)
  if (!live) return <group>{sticks}</group>
  return (
    <Clickable label="Skills — the RAM" onSelect={() => focusOn('memory')} disabled={focused}>
      {sticks}
    </Clickable>
  )
}

function Stick({ index, data, live, focused }: { index: number; data: StickData; live: boolean; focused: boolean }) {
  const ref = useRef<Group>(null)
  const pulled = useStore((s) => live && data.skills.some((k) => k.name === s.selectedSkill))
  const selectSkill = useStore((s) => s.selectSkill)
  const bar = useMemo(() => rgbGlow(0.6 + index * 0.06), [index])
  const home = useMemo(() => new Vector3(RAM.x[index], RAM.y, SLOT_TOP + STICK.height / 2), [index])

  useFrame((_, delta) => {
    const g = ref.current
    if (!g) return
    const target = pulled ? PULLED : home
    g.position.x = MathUtils.damp(g.position.x, target.x, 8, delta)
    g.position.y = MathUtils.damp(g.position.y, target.y, 8, delta)
    g.position.z = MathUtils.damp(g.position.z, target.z, 8, delta)
    g.quaternion.slerp(pulled ? PULLED_TURN : INSTALLED, 1 - Math.exp(-8 * delta))
  })

  const half = STICK.height / 2
  const stick = (
    <group ref={ref} position={home} quaternion={INSTALLED}>
      {/* Heat spreader */}
      <RoundedBox args={[STICK.length, STICK.height - 0.5, STICK.thickness]} radius={0.12} position={[0, -0.25, 0]} castShadow>
        <meshStandardMaterial color="#25292f" roughness={0.35} metalness={0.6} />
      </RoundedBox>
      {/* Light bar along the top edge */}
      <mesh position={[0, half - 0.25, 0]} material={bar}>
        <boxGeometry args={[STICK.length - 0.2, 0.5, STICK.thickness * 0.8]} />
      </mesh>
      {/* Gold contacts (hidden in the slot until the stick is pulled) */}
      <mesh position={[0, -half - 0.2, 0]}>
        <boxGeometry args={[STICK.length - 0.6, 0.4, 0.12]} />
        <meshStandardMaterial color={COLORS.gold} metalness={0.6} roughness={0.3} />
      </mesh>

      {data.category && (
        <Suspense fallback={null}>
          <Text font={TEXT_FONT}
            position={[-STICK.length / 2 + 0.75, -0.25, STICK.thickness / 2 + 0.01]}
            rotation-z={Math.PI / 2}
            fontSize={0.36}
            letterSpacing={0.08}
            material={CATEGORY_LABEL}
            anchorX="center"
            anchorY="middle"
            maxWidth={2.6}
          >
            {data.category.toUpperCase()}
          </Text>
        </Suspense>
      )}
      {data.skills.map((skill, i) => (
        <Chip
          key={skill.name}
          skill={skill}
          col={i % CHIPS.cols}
          row={Math.floor(i / CHIPS.cols)}
          clickable={live && pulled}
          onSelect={() => selectSkill(skill.name)}
        />
      ))}
    </group>
  )

  if (!live || !focused || pulled || data.skills.length === 0) return stick
  return (
    <Clickable label={`Pull out: ${data.category}`} onSelect={() => selectSkill(data.skills[0].name)}>
      {stick}
    </Clickable>
  )
}

function Chip({ skill, col, row, clickable, onSelect }: { skill: Skill; col: number; row: number; clickable: boolean; onSelect: () => void }) {
  const selected = useStore((s) => s.selectedSkill === skill.name)
  const x = -STICK.length / 2 + 1.6 + CHIPS.width / 2 + col * (CHIPS.width + CHIPS.gap)
  const y = 0.3 - row * (CHIPS.height + CHIPS.gap)
  const chip = (
    <group position={[x, y, STICK.thickness / 2 + 0.06]}>
      <mesh>
        <boxGeometry args={[CHIPS.width, CHIPS.height, 0.1]} />
        <meshStandardMaterial color={selected ? '#2d3440' : '#121418'} roughness={0.5} />
      </mesh>
      {/* Category colour dot */}
      <mesh position={[-CHIPS.width / 2 + 0.22, 0, 0.055]}>
        <circleGeometry args={[0.1, 12]} />
        <meshBasicMaterial color={categoryColor(skill.category)} toneMapped={false} />
      </mesh>
      <Suspense fallback={null}>
        <Text font={TEXT_FONT}
          position={[0.12, 0, 0.06]}
          fontSize={0.34}
          material={LABEL}
          anchorX="center"
          anchorY="middle"
          maxWidth={CHIPS.width - 0.5}
        >
          {skill.name}
        </Text>
      </Suspense>
    </group>
  )
  return clickable ? (
    <Clickable label={skill.name} onSelect={onSelect}>
      {chip}
    </Clickable>
  ) : (
    chip
  )
}
