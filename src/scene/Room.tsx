import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instance, Instances, RoundedBox } from '@react-three/drei'
import { MathUtils, Vector3, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { DESK_HEIGHT, DESK_POSITION, DOOR, PLANT_POSITION, ROOM_SIZE, WAINSCOT_HEIGHT, WALL_HEIGHT } from './layout'
import { useStore } from '../store'
import { FLOOR_TILE_SIZE, makeWoodFloorTexture } from './woodFloor'

// Placeholder room built from primitives. Each piece will later be replaced
// by a model exported from Blender (with baked lighting).

const half = ROOM_SIZE / 2

export function Room() {
  return (
    <group>
      <Floor />

      {/* Back wall */}
      <mesh position={[0, WALL_HEIGHT / 2, -half - 0.1]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE, WALL_HEIGHT, 0.2]} />
        <meshStandardMaterial color="#e7ded1" />
      </mesh>

      {/* Left wall: runs from behind the back wall (to close the corner) to
          the front edge of the floor, flush with it. */}
      <mesh position={[-half - 0.1, WALL_HEIGHT / 2, -0.1]} receiveShadow>
        <boxGeometry args={[0.2, WALL_HEIGHT, ROOM_SIZE + 0.2]} />
        <meshStandardMaterial color="#d9cfc1" />
      </mesh>

      <Wainscoting />

      {/* Rug under the robot */}
      <mesh position={[0, 0.01, 0.4]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[1.8, 48]} />
        <meshStandardMaterial color="#5b6c8f" />
      </mesh>
      <mesh position={[0, 0.012, 0.4]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.45, 1.55, 48]} />
        <meshStandardMaterial color="#8fa0c4" />
      </mesh>

      <Desk />
      <Chair />
      <StickyNotes />
      <Plant position={PLANT_POSITION} />
    </group>
  )
}

// --- Floor -------------------------------------------------------------------

/**
 * Floor slab: wooden planks on top, plain wood on the edges. A box has one
 * material per face (+x, -x, +y, -y, +z, -z); only the top gets the planks,
 * since the thin sides would squash the texture.
 */
function Floor() {
  const planks = useMemo(() => {
    const texture = makeWoodFloorTexture()
    texture.repeat.set(ROOM_SIZE / FLOOR_TILE_SIZE, ROOM_SIZE / FLOOR_TILE_SIZE)
    return texture
  }, [])
  useEffect(() => () => planks.dispose(), [planks])

  return (
    <mesh position={[0, -0.1, 0]} receiveShadow>
      <boxGeometry args={[ROOM_SIZE, 0.2, ROOM_SIZE]} />
      {[0, 1, 2, 3, 4, 5].map((face) =>
        face === 2 ? (
          <meshStandardMaterial key={face} attach="material-2" map={planks} roughness={0.7} />
        ) : (
          <meshStandardMaterial key={face} attach={`material-${face}`} color="#8a6343" />
        ),
      )}
    </mesh>
  )
}

// --- Walls -------------------------------------------------------------------

const PANEL_COLOR = '#b89c7a'
const BATTEN_COLOR = '#a88b69'
const TRIM_COLOR = '#f3ede4'
const BATTEN_SPACING = 0.55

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
 * Wood panelling on the lower part of both walls, topped with a chair rail,
 * with white baseboards. The vertical battens are instanced (one draw call).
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

/** A few sticky notes on the wall beside the laptop. */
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
        <meshStandardMaterial color="#6b4f3a" />
      </mesh>
      {[
        [-legX, legZ],
        [legX, legZ],
        [-legX, -legZ],
        [legX, -legZ],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, (DESK_HEIGHT - 0.06) / 2, z]} castShadow>
          <boxGeometry args={[0.07, DESK_HEIGHT - 0.06, 0.07]} />
          <meshStandardMaterial color="#3f2f24" />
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

      {/* Stack of books */}
      {[
        { y: 0.03, color: '#1d4ed8', w: 0.34, rot: 0.05 },
        { y: 0.085, color: '#b91c1c', w: 0.3, rot: -0.12 },
        { y: 0.135, color: '#15803d', w: 0.32, rot: 0.2 },
      ].map((b) => (
        <mesh key={b.color} position={[1.0, DESK_HEIGHT + b.y, -0.3]} rotation-y={b.rot} castShadow>
          <boxGeometry args={[b.w, 0.05, 0.24]} />
          <meshStandardMaterial color={b.color} />
        </mesh>
      ))}

      <Headphones position={[-0.85, DESK_HEIGHT, 0.32]} />
      {/* Desk lamp */}
      <group position={[-1.0, DESK_HEIGHT, -0.25]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 20]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.56, 8]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
        <mesh position={[0.08, 0.58, 0]} rotation-z={-0.9} castShadow>
          <coneGeometry args={[0.12, 0.2, 20, 1, true]} />
          <meshStandardMaterial color="#facc15" side={2} />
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
        <meshStandardMaterial color="#334155" />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.7, 0.08]} radius={0.03} position={[0, 0.95, 0.28]} castShadow>
        <meshStandardMaterial color="#334155" />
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

function Plant({ position }: { position: Vector3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.22, 0.5, 20]} />
        <meshStandardMaterial color="#c2410c" />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#16a34a" flatShading />
      </mesh>
      <mesh position={[0.2, 1.25, 0.1]} castShadow>
        <icosahedronGeometry args={[0.32, 1]} />
        <meshStandardMaterial color="#22c55e" flatShading />
      </mesh>
    </group>
  )
}
