import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instance, Instances, RoundedBox } from '@react-three/drei'
import { MathUtils, Vector3, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { DESK_HEIGHT, DESK_POSITION, DOOR, PLANT_POSITION, ROOM_SIZE, WAINSCOT_HEIGHT, WALL_HEIGHT } from './layout'
import { useStore } from '../store'
import { Capacitor } from './Capacitor'
import { CircuitBoard } from './CircuitBoard'
import { BEIGE, BEIGE_DARK, CHIP, GOLD } from './retro'

// The inside of the old PC, built from primitives: a circuit-board floor, sheet
// metal walls with fins and vents, and a desk standing on brass standoffs.

const half = ROOM_SIZE / 2

export function Room() {
  return (
    <group>
      <CircuitBoard />

      {/* Back wall */}
      <mesh position={[0, WALL_HEIGHT / 2, -half - 0.1]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE, WALL_HEIGHT, 0.2]} />
        <meshStandardMaterial color="#d6ccb2" roughness={0.7} />
      </mesh>

      {/* Left wall: runs from behind the back wall (to close the corner) to
          the front edge of the floor, flush with it. */}
      <mesh position={[-half - 0.1, WALL_HEIGHT / 2, -0.1]} receiveShadow>
        <boxGeometry args={[0.2, WALL_HEIGHT, ROOM_SIZE + 0.2]} />
        <meshStandardMaterial color="#cabfa4" roughness={0.7} />
      </mesh>

      <Wainscoting />

      <CaseDetails />
      <RibbonCable />

      <Desk />
      <Chair />
      <StickyNotes />
      <CapacitorBank position={PLANT_POSITION} />
    </group>
  )
}

// --- Walls -------------------------------------------------------------------

const PANEL_COLOR = '#6f7068'
const BATTEN_COLOR = '#a3a498'
const TRIM_COLOR = '#b5aa8d'
const BATTEN_SPACING = 0.2

// How far each layer sticks out from the wall. Every layer has its own depth
// so no two faces are coplanar (coplanar faces z-fight = flicker).
const PANEL_DEPTH = 0.025
const BATTEN_DEPTH = 0.02 // sits on top of the panel
const BASEBOARD = { height: 0.16, depth: 0.05 }
const RAIL = { height: 0.06, depth: 0.055 }

/** A straight stretch of panelling along one wall, from `from` to `to`. */
interface Run {
  wall: 'back' | 'left'
  from: number
  to: number
}

// The left wall skips the doorway (door width + frame on both sides), and
// starts just past the back wall's trim so the corner pieces don't overlap.
const DOOR_GAP = DOOR.width / 2 + 0.08
const RUNS: Run[] = [
  { wall: 'back', from: -half, to: half },
  { wall: 'left', from: -half + RAIL.depth, to: DOOR.position.z - DOOR_GAP },
  { wall: 'left', from: DOOR.position.z + DOOR_GAP, to: half },
]

/** Position along a run + distance out from its wall → world position. */
function onWall(wall: Run['wall'], along: number, y: number, out: number): [number, number, number] {
  return wall === 'back' ? [along, y, -half + out] : [-half + out, y, along]
}

/** Box size for something `length` long along the wall and `depth` deep. */
function wallBox(wall: Run['wall'], length: number, height: number, depth: number): [number, number, number] {
  return wall === 'back' ? [length, height, depth] : [depth, height, length]
}

/**
 * Heatsink fins on the lower part of both walls, between two beige rails. The
 * fins are instanced (one draw call).
 */
function Wainscoting() {
  const battens = useMemo(() => {
    const list: { position: [number, number, number]; rotationY: number }[] = []
    for (const run of RUNS) {
      for (let t = run.from + BATTEN_SPACING / 2; t < run.to - 0.1; t += BATTEN_SPACING) {
        list.push({
          position: onWall(run.wall, t, WAINSCOT_HEIGHT / 2, PANEL_DEPTH + BATTEN_DEPTH / 2),
          rotationY: run.wall === 'back' ? 0 : Math.PI / 2,
        })
      }
    }
    return list
  }, [])

  return (
    <group>
      {RUNS.map((run) => {
        const length = run.to - run.from
        const mid = (run.from + run.to) / 2
        return (
          <group key={`${run.wall}${run.from}`}>
            <mesh position={onWall(run.wall, mid, WAINSCOT_HEIGHT / 2, PANEL_DEPTH / 2)} receiveShadow>
              <boxGeometry args={wallBox(run.wall, length, WAINSCOT_HEIGHT, PANEL_DEPTH)} />
              <meshStandardMaterial color={PANEL_COLOR} roughness={0.8} />
            </mesh>
            <mesh position={onWall(run.wall, mid, WAINSCOT_HEIGHT, RAIL.depth / 2)} castShadow>
              <boxGeometry args={wallBox(run.wall, length, RAIL.height, RAIL.depth)} />
              <meshStandardMaterial color={TRIM_COLOR} />
            </mesh>
            <mesh position={onWall(run.wall, mid, BASEBOARD.height / 2, BASEBOARD.depth / 2)}>
              <boxGeometry args={wallBox(run.wall, length, BASEBOARD.height, BASEBOARD.depth)} />
              <meshStandardMaterial color={TRIM_COLOR} />
            </mesh>
          </group>
        )
      })}

      {/* frustumCulled off: the instanced mesh's bounding sphere is computed
          before the instances are placed, so three.js would wrongly cull all
          battens whenever the room's origin leaves the view (they'd blink). */}
      <Instances limit={battens.length} frustumCulled={false}>
        <boxGeometry args={[0.05, WAINSCOT_HEIGHT - 0.2, BATTEN_DEPTH]} />
        <meshStandardMaterial color={BATTEN_COLOR} roughness={0.8} />
        {battens.map((b, i) => (
          <Instance key={i} position={b.position} rotation-y={b.rotationY} />
        ))}
      </Instances>
    </group>
  )
}

/** Vent slots and screws in the sheet-metal walls. */
function CaseDetails() {
  const slots = useMemo(() => {
    const list: { position: [number, number, number]; rotationY: number }[] = []
    for (let along = -4.4; along <= 4.4; along += 0.2) {
      list.push({ position: onWall('back', along, 4.4, 0.002), rotationY: 0 })
      list.push({ position: onWall('left', along, 4.4, 0.002), rotationY: Math.PI / 2 })
    }
    return list
  }, [])
  const screws: [number, number, number][] = []
  for (const wall of ['back', 'left'] as const) {
    for (const along of [-4.75, 4.75]) for (const y of [1.4, 4.8]) screws.push(onWall(wall, along, y, -0.02))
  }

  return (
    <group>
      <Instances limit={slots.length} frustumCulled={false}>
        <boxGeometry args={[0.08, 0.42, 0.01]} />
        <meshStandardMaterial color="#2e2b25" />
        {slots.map((slot, i) => (
          <Instance key={i} position={slot.position} rotation-y={slot.rotationY} />
        ))}
      </Instances>
      <Instances limit={screws.length} frustumCulled={false}>
        <sphereGeometry args={[0.045, 12, 8]} />
        <meshStandardMaterial color="#a9a798" roughness={0.6} />
        {screws.map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>
    </group>
  )
}

/** Flat grey ribbon cable from the projects monitor down to the board. */
function RibbonCable() {
  const wires = 12
  const height = 1.75
  return (
    <group position={[-1.5, 0, -half + 0.085]}>
      {Array.from({ length: wires }, (_, i) => (
        <mesh key={i} position={[(i - (wires - 1) / 2) * 0.05, height / 2, 0]}>
          <boxGeometry args={[0.044, height, 0.03]} />
          {/* One red wire marks pin 1 */}
          <meshStandardMaterial color={i === 0 ? '#b3362b' : '#8b8d90'} roughness={0.8} />
        </mesh>
      ))}
      {/* Connector on the board */}
      <mesh position={[0, 0.08, 0.02]} castShadow>
        <boxGeometry args={[0.78, 0.16, 0.14]} />
        <meshStandardMaterial color={CHIP} />
      </mesh>
    </group>
  )
}

/** A few sticky notes on the wall beside the computer. */
function StickyNotes() {
  const notes = [
    { x: 3.35, y: 1.95, color: '#fde047', rot: 0.06 },
    { x: 3.7, y: 1.85, color: '#f9a8d4', rot: -0.08 },
    { x: 3.5, y: 1.6, color: '#86efac', rot: 0.03 },
  ]
  return (
    <group>
      {notes.map((n) => (
        <mesh key={n.color} position={[n.x, n.y, -half + 0.008]} rotation-z={n.rot}>
          <planeGeometry args={[0.22, 0.22]} />
          <meshStandardMaterial color={n.color} />
        </mesh>
      ))}
    </group>
  )
}

function Desk() {
  const legX = 1.1
  const legZ = 0.45
  return (
    <group position={DESK_POSITION}>
      <mesh position={[0, DESK_HEIGHT - 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.06, 1.15]} />
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.7} />
      </mesh>
      {[
        [-legX, legZ],
        [legX, legZ],
        [-legX, -legZ],
        [legX, -legZ],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, (DESK_HEIGHT - 0.06) / 2, z]} castShadow>
          {/* Hexagonal brass standoffs */}
          <cylinderGeometry args={[0.06, 0.06, DESK_HEIGHT - 0.06, 6]} />
          <meshStandardMaterial color={GOLD} metalness={0.35} roughness={0.4} flatShading />
        </mesh>
      ))}
      {/* Mug, steaming */}
      <mesh position={[0.95, DESK_HEIGHT + 0.08, 0.2]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.16, 20]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
      <mesh position={[1.03, DESK_HEIGHT + 0.09, 0.2]} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.04, 0.012, 8, 16]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
      <Steam position={[0.95, DESK_HEIGHT + 0.17, 0.2]} />

      {/* Stack of floppy disks */}
      {[
        { y: 0.012, color: '#232b3d', rot: 0.05 },
        { y: 0.036, color: '#7a2f2a', rot: -0.14 },
        { y: 0.06, color: '#2d5a3f', rot: 0.2 },
      ].map((f) => (
        <group key={f.color} position={[1.0, DESK_HEIGHT + f.y, -0.3]} rotation-y={f.rot}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.02, 0.28]} />
            <meshStandardMaterial color={f.color} />
          </mesh>
          <mesh position={[0, 0.011, -0.09]}>
            <boxGeometry args={[0.14, 0.004, 0.09]} />
            <meshStandardMaterial color="#c7cdd6" />
          </mesh>
          <mesh position={[0, 0.011, 0.06]}>
            <boxGeometry args={[0.2, 0.004, 0.12]} />
            <meshStandardMaterial color="#f5efe0" />
          </mesh>
        </group>
      ))}

      <Headphones position={[-0.85, DESK_HEIGHT, 0.32]} />
      {/* Desk lamp */}
      <group position={[-1.0, DESK_HEIGHT, -0.25]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 20]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.56, 8]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
        <mesh position={[0.08, 0.58, 0]} rotation-z={-0.9} castShadow>
          <coneGeometry args={[0.12, 0.2, 20, 1, true]} />
          <meshStandardMaterial color={BEIGE} side={2} />
        </mesh>
        {/* The bulb's light lives in Lights.tsx (it reacts to the wall switch). */}
      </group>
    </group>
  )
}

/** Headphones lying on the desk. */
function Headphones({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation-y={0.5}>
      {/* Headband, lying flat */}
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.13, 0.018, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.13, 0.035, 0.02]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 20]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/** Wisps of steam rising from the mug on a loop. */
function Steam({ position }: { position: [number, number, number] }) {
  const puffs = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => {
    puffs.current.forEach((puff, i) => {
      if (!puff) return
      const phase = (clock.elapsedTime * 0.35 + i / 3) % 1
      puff.position.set(Math.sin(phase * 6 + i) * 0.02, phase * 0.35, 0)
      puff.scale.setScalar(0.5 + phase)
      ;(puff.material as MeshBasicMaterial).opacity = Math.sin(phase * Math.PI) * 0.35
    })
  })
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            puffs.current[i] = m
          }}
        >
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

const CHAIR_HOME = new Vector3(DESK_POSITION.x, 0, DESK_POSITION.z + 1.1)
/** Where the chair rolls to while the camera is on the laptop, so it never blocks the view. */
const CHAIR_ASIDE = CHAIR_HOME.clone().add(new Vector3(1.0, 0, 0.45))

function Chair() {
  const ref = useRef<Group>(null)
  const aside = useStore((s) => s.focus === 'laptop')

  useFrame((_, delta) => {
    const chair = ref.current
    if (!chair) return
    const to = aside ? CHAIR_ASIDE : CHAIR_HOME
    chair.position.x = MathUtils.damp(chair.position.x, to.x, 4, delta)
    chair.position.z = MathUtils.damp(chair.position.z, to.z, 4, delta)
    chair.rotation.y = MathUtils.damp(chair.rotation.y, Math.PI + (aside ? 0.9 : 0.25), 4, delta)
  })

  return (
    <group ref={ref} position={CHAIR_HOME} rotation-y={Math.PI + 0.25}>
      <RoundedBox args={[0.6, 0.08, 0.6]} radius={0.03} position={[0, 0.55, 0]} castShadow>
        <meshStandardMaterial color="#4d5a52" />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.7, 0.08]} radius={0.03} position={[0, 0.95, 0.28]} castShadow>
        <meshStandardMaterial color="#4d5a52" />
      </RoundedBox>
      <mesh position={[0, 0.27, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.05, 20]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
    </group>
  )
}

/** Three electrolytic capacitors soldered to the board. */
function CapacitorBank({ position }: { position: Vector3 }) {
  return (
    <group position={position}>
      <Capacitor position={[-0.12, 0, -0.2]} radius={0.27} height={1.35} color="#1d3f73" />
      <Capacitor position={[0.2, 0, 0.3]} radius={0.22} height={0.95} color="#2b2b30" />
      <Capacitor position={[0.42, 0, -0.28]} radius={0.17} height={0.6} color="#1d3f73" />
    </group>
  )
}
