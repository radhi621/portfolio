import { useEffect, useMemo } from 'react'
import { Instance, Instances } from '@react-three/drei'
import { ExtrudeGeometry, Shape } from 'three'
import { M, OUTSIDE, outZ } from './bedroomLayout'

// The real street outside the bedroom window, in 3D at real-world sizes, so
// the view through the window has depth and shifts as the camera moves: our
// lawn and hedge, pavements and the road with parked cars and street lamps,
// a row of houses across the street with front-garden trees, and a tree line
// far behind. Distances are in metres (see OUTSIDE) and converted with M.
//
// Layers that lie on top of each other (windows on walls, road on grass) are
// kept a clear gap apart: from hundreds of units away, surfaces closer than
// that fight over the same pixels and flicker.

const noRaycast = () => null
const G = OUTSIDE.groundY
/** Gap between stacked layers, in scene units (about 2 cm). */
const LAYER = 0.3
const [LEFT, RIGHT] = OUTSIDE.extent

function random(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

export function Street() {
  return (
    <group>
      <Ground />
      <Hedge />
      <Houses />
      <Trees />
      <Cars />
      <StreetLamps />
      <TreeLine />
    </group>
  )
}

/** A flat strip of ground between two distances from the wall, across the whole street. */
function Strip({ from, to, color, lift = 0 }: { from: number; to: number; color: string; lift?: number }) {
  const width = (RIGHT - LEFT) * M
  return (
    <mesh
      position={[((LEFT + RIGHT) / 2) * M, G + lift, (outZ(from) + outZ(to)) / 2]}
      rotation-x={-Math.PI / 2}
      receiveShadow
      raycast={noRaycast}
    >
      <planeGeometry args={[width, (to - from) * M]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  )
}

function Ground() {
  const [roadFrom, roadTo] = OUTSIDE.road
  const dashes = useMemo(() => {
    const list: number[] = []
    for (let x = LEFT; x < RIGHT; x += 6) list.push(x)
    return list
  }, [])
  return (
    <group>
      {/* Grass everywhere, then pavements, road and kerbs on top */}
      <Strip from={0} to={OUTSIDE.treeLine + 20} color="#6e9c4c" />
      <Strip from={OUTSIDE.nearPavement[0]} to={OUTSIDE.nearPavement[1]} color="#b9b4aa" lift={LAYER * 2} />
      <Strip from={roadFrom} to={roadTo} color="#4a4c52" lift={LAYER} />
      <Strip from={OUTSIDE.farPavement[0]} to={OUTSIDE.farPavement[1]} color="#b9b4aa" lift={LAYER * 2} />
      {/* White dashes down the middle of the road */}
      <Instances limit={dashes.length} frustumCulled={false}>
        <planeGeometry args={[3 * M, 0.15 * M]} />
        <meshStandardMaterial color="#eeeeea" roughness={0.9} />
        {dashes.map((x) => (
          <Instance key={x} position={[x * M, G + LAYER * 2, outZ((roadFrom + roadTo) / 2)]} rotation-x={-Math.PI / 2} />
        ))}
      </Instances>
    </group>
  )
}

/** A clipped privet hedge along the front of our garden. */
function Hedge() {
  const z = outZ(OUTSIDE.hedge)
  const height = 1.1 * M
  return (
    <group>
      <mesh position={[((LEFT + RIGHT) / 2) * M, G + height / 2, z]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[(RIGHT - LEFT) * M, height, 0.8 * M]} />
        <meshStandardMaterial color="#3f6e32" roughness={1} />
      </mesh>
      {/* Bumpy top */}
      <Instances limit={70} frustumCulled={false}>
        <sphereGeometry args={[0.45 * M, 8, 6]} />
        <meshStandardMaterial color="#467838" roughness={1} flatShading />
        {Array.from({ length: 70 }, (_, i) => (
          <Instance key={i} position={[(LEFT + (i + 0.5) * ((RIGHT - LEFT) / 70)) * M, G + height, z]} />
        ))}
      </Instances>
    </group>
  )
}

// --- Houses across the street ---------------------------------------------------

const WALL_COLORS = ['#e8dcc4', '#d9c8a8', '#c9d6dc', '#e4c9b4', '#d7dcc0', '#f0e6d2']
const ROOF_COLORS = ['#5b4a44', '#6e3f35', '#4c4f57', '#7a4a3a']

interface HouseSpec {
  x: number
  width: number
  height: number
  wall: string
  roof: string
  garage: boolean
}

function makeHouses(): HouseSpec[] {
  const rand = random(17)
  const list: HouseSpec[] = []
  for (let x = LEFT + 6; x < RIGHT - 6; x += 12 + rand() * 2) {
    list.push({
      x,
      width: 8 + rand() * 2,
      height: 5.6 + rand() * 1.2,
      wall: WALL_COLORS[Math.floor(rand() * WALL_COLORS.length)],
      roof: ROOF_COLORS[Math.floor(rand() * ROOF_COLORS.length)],
      garage: rand() < 0.4,
    })
  }
  return list
}

function Houses() {
  const houses = useMemo(() => makeHouses(), [])
  return (
    <group>
      {houses.map((h) => (
        <House key={h.x} spec={h} />
      ))}
    </group>
  )
}

/** A two-storey house facing the street: walls, a pitched roof, windows, a door and a chimney. */
function House({ spec }: { spec: HouseSpec }) {
  const w = spec.width * M
  const h = spec.height * M
  const d = OUTSIDE.houseDepth * M
  const overhang = 0.4 * M
  const roofHeight = 2.8 * M
  const roof = useMemo(() => {
    // Triangle across the depth, stretched along the width.
    const shape = new Shape()
    shape.moveTo(-d / 2 - overhang, 0)
    shape.lineTo(d / 2 + overhang, 0)
    shape.lineTo(0, roofHeight)
    shape.closePath()
    const geometry = new ExtrudeGeometry(shape, { depth: w + overhang * 2, bevelEnabled: false })
    geometry.translate(0, 0, -(w + overhang * 2) / 2)
    return geometry
  }, [w, d, overhang, roofHeight])
  useEffect(() => () => roof.dispose(), [roof])

  const front = d / 2 + LAYER
  const windowW = 1.2 * M
  const windowH = 1.3 * M
  const columns = [-w * 0.3, 0, w * 0.3]

  return (
    <group position={[spec.x * M, G, outZ(OUTSIDE.houseFront) - d / 2]}>
      <mesh position-y={h / 2} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={spec.wall} roughness={0.9} />
      </mesh>
      <mesh geometry={roof} position-y={h} rotation-y={Math.PI / 2} castShadow raycast={noRaycast}>
        <meshStandardMaterial color={spec.roof} roughness={0.85} />
      </mesh>
      {/* Chimney */}
      <mesh position={[w * 0.3, h + roofHeight * 0.7, -d * 0.15]} castShadow raycast={noRaycast}>
        <boxGeometry args={[0.7 * M, 1.6 * M, 0.7 * M]} />
        <meshStandardMaterial color="#8a5a48" roughness={0.9} />
      </mesh>
      {/* Windows: upstairs row, then downstairs either side of the door */}
      {[...columns.map((x) => [x, h * 0.72]), [columns[0], h * 0.3], [columns[2], h * 0.3]].map(([x, y], i) => (
        <group key={i} position={[x, y, front]}>
          <mesh raycast={noRaycast}>
            <planeGeometry args={[windowW + 0.25 * M, windowH + 0.25 * M]} />
            <meshStandardMaterial color="#f4f1ea" />
          </mesh>
          <mesh position-z={LAYER} raycast={noRaycast}>
            <planeGeometry args={[windowW, windowH]} />
            <meshStandardMaterial color="#5a7286" roughness={0.2} metalness={0.1} />
          </mesh>
        </group>
      ))}
      {/* Front door, or a garage door */}
      <mesh position={[0, (spec.garage ? 2.2 : 2.1) * M * 0.5, front]} raycast={noRaycast}>
        <planeGeometry args={[(spec.garage ? 2.6 : 1.0) * M, (spec.garage ? 2.2 : 2.1) * M]} />
        <meshStandardMaterial color={spec.garage ? '#e9e6dd' : '#6b3b2a'} roughness={0.7} />
      </mesh>
    </group>
  )
}

// --- Trees, cars, lamps -------------------------------------------------------------

const FOLIAGE = ['#4f7f3f', '#5f8f45', '#46703a', '#5a8a3c']

/** A broadleaf tree: trunk and a few overlapping leafy clumps. */
function Tree({ x, z, scale = 1, seed }: { x: number; z: number; scale?: number; seed: number }) {
  const rand = useMemo(() => random(seed), [seed])
  const clumps = useMemo(
    () =>
      Array.from({ length: 4 }, () => ({
        offset: [(rand() - 0.5) * 2.4, 4.6 + rand() * 1.6, (rand() - 0.5) * 2.4] as const,
        radius: 1.7 + rand() * 0.8,
        color: FOLIAGE[Math.floor(rand() * FOLIAGE.length)],
      })),
    [rand],
  )
  return (
    <group position={[x * M, G, outZ(z)]} scale={scale}>
      <mesh position-y={2.2 * M} castShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.16 * M, 0.24 * M, 4.4 * M, 8]} />
        <meshStandardMaterial color="#5b4331" roughness={1} />
      </mesh>
      {clumps.map((c, i) => (
        <mesh
          key={i}
          position={[c.offset[0] * M, c.offset[1] * M, c.offset[2] * M]}
          castShadow
          raycast={noRaycast}
        >
          <icosahedronGeometry args={[c.radius * M, 1]} />
          <meshStandardMaterial color={c.color} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

function Trees() {
  const trees = useMemo(() => {
    const rand = random(29)
    const list: { x: number; z: number; scale: number }[] = []
    // Street trees along both pavements and some in front gardens, with a gap
    // straight out from the window so the houses across the road show.
    const inView = (x: number, from: number, to: number) => x > from && x < to
    for (let x = LEFT + 4; x < RIGHT; x += 14 + rand() * 6) {
      if (!inView(x, -22, 4)) list.push({ x, z: 7, scale: 0.8 + rand() * 0.3 })
    }
    for (let x = LEFT + 10; x < RIGHT; x += 13 + rand() * 6) {
      if (!inView(x, -28, -4)) list.push({ x, z: 16, scale: 0.85 + rand() * 0.3 })
    }
    for (let x = LEFT + 3; x < RIGHT; x += 17 + rand() * 8) list.push({ x, z: 20, scale: 0.7 + rand() * 0.3 })
    return list
  }, [])
  return (
    <group>
      {trees.map((t, i) => (
        <Tree key={i} x={t.x} z={t.z} scale={t.scale} seed={i + 3} />
      ))}
    </group>
  )
}

/** A parked hatchback: body, cabin with glass, four wheels. */
function Car({ x, color }: { x: number; color: string }) {
  const z = outZ(OUTSIDE.road[1] - 1.3)
  return (
    <group position={[x * M, G, z]}>
      <mesh position-y={0.55 * M} castShadow raycast={noRaycast}>
        <boxGeometry args={[4.2 * M, 0.7 * M, 1.75 * M]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[-0.3 * M, 1.15 * M, 0]} castShadow raycast={noRaycast}>
        <boxGeometry args={[2.4 * M, 0.6 * M, 1.6 * M]} />
        <meshStandardMaterial color="#2c3540" roughness={0.15} metalness={0.4} />
      </mesh>
      {[-1.35, 1.35].flatMap((wx) =>
        [-0.85, 0.85].map((wz) => (
          <mesh key={`${wx}${wz}`} position={[wx * M, 0.32 * M, wz * M]} rotation-x={Math.PI / 2} raycast={noRaycast}>
            <cylinderGeometry args={[0.32 * M, 0.32 * M, 0.22 * M, 16]} />
            <meshStandardMaterial color="#1b1b1d" roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  )
}

function Cars() {
  return (
    <group>
      <Car x={-30} color="#b8322a" />
      <Car x={-52} color="#2f5fa8" />
      <Car x={6} color="#e2d6b8" />
    </group>
  )
}

/** Street lamps along our side of the road. */
function StreetLamps() {
  const z = outZ(OUTSIDE.nearPavement[1] - 0.3)
  const positions = useMemo(() => {
    const list: number[] = []
    for (let x = LEFT + 12; x < RIGHT; x += 26) list.push(x)
    return list
  }, [])
  return (
    <group>
      {positions.map((x) => (
        <group key={x} position={[x * M, G, z]}>
          <mesh position-y={3 * M} castShadow raycast={noRaycast}>
            <cylinderGeometry args={[0.07 * M, 0.1 * M, 6 * M, 8]} />
            <meshStandardMaterial color="#3d4148" roughness={0.6} metalness={0.3} />
          </mesh>
          <mesh position={[0, 6 * M, -0.6 * M]} raycast={noRaycast}>
            <boxGeometry args={[0.35 * M, 0.2 * M, 1.4 * M]} />
            <meshStandardMaterial color="#3d4148" roughness={0.6} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** A soft wall of trees far behind the houses, so the view doesn't end at a bare horizon. */
function TreeLine() {
  const clumps = useMemo(() => {
    const rand = random(41)
    return Array.from({ length: 90 }, (_, i) => ({
      x: LEFT * 1.6 + (i / 90) * (RIGHT - LEFT) * 1.9,
      z: OUTSIDE.treeLine + rand() * 10,
      y: 5 + rand() * 4,
      r: 4 + rand() * 3,
    }))
  }, [])
  return (
    <Instances limit={clumps.length} frustumCulled={false}>
      <icosahedronGeometry args={[M, 1]} />
      <meshStandardMaterial color="#4a7a3e" roughness={1} flatShading />
      {clumps.map((c, i) => (
        <Instance key={i} position={[c.x * M, G + c.y * M, outZ(c.z)]} scale={c.r} />
      ))}
    </Instances>
  )
}
