import { RoundedBox } from '@react-three/drei'
import { DESK_HEIGHT, DESK_POSITION, ROOM_SIZE } from './layout'

// Placeholder room built from primitives. Each piece will later be replaced
// by a model exported from Blender (with baked lighting).

const half = ROOM_SIZE / 2
const WALL_HEIGHT = 5

export function Room() {
  return (
    <group>
      {/* Floor */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE, 0.2, ROOM_SIZE]} />
        <meshStandardMaterial color="#b98b62" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, WALL_HEIGHT / 2, -half - 0.1]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE, WALL_HEIGHT, 0.2]} />
        <meshStandardMaterial color="#e7ded1" />
      </mesh>

      {/* Left wall */}
      <mesh position={[-half - 0.1, WALL_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[0.2, WALL_HEIGHT, ROOM_SIZE + 0.4]} />
        <meshStandardMaterial color="#d9cfc1" />
      </mesh>

      {/* Rug under the robot */}
      <mesh position={[0, 0.01, 0.4]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[1.8, 48]} />
        <meshStandardMaterial color="#5b6c8f" />
      </mesh>

      <Desk />
      <Chair />
      <Bookshelf />
      <Window />
      <Plant position={[-4, 0, 3.6]} />
      <Frame position={[1.2, 2.9, -half + 0.02]} />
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
      {/* Mug */}
      <mesh position={[0.95, DESK_HEIGHT + 0.08, 0.2]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.16, 20]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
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
        <pointLight position={[0.15, 0.5, 0.05]} intensity={1.5} distance={3} color="#ffd8a8" />
      </group>
    </group>
  )
}

function Chair() {
  return (
    <group position={[DESK_POSITION.x, 0, DESK_POSITION.z + 1.1]} rotation-y={Math.PI + 0.25}>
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

const BOOK_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#14b8a6']

function Bookshelf() {
  const width = 1.8
  const height = 3
  const depth = 0.5
  const board = 0.06
  const shelves = [0.06, 0.76, 1.46, 2.16] // top surface of each shelf board
  const wood = '#8b5e3c'
  return (
    <group position={[-half + depth / 2 + 0.02, 0, -2.2]} rotation-y={Math.PI / 2}>
      {/* Back panel */}
      <mesh position={[0, height / 2, -depth / 2 + 0.02]} receiveShadow>
        <boxGeometry args={[width, height, 0.04]} />
        <meshStandardMaterial color="#5c3d27" />
      </mesh>
      {/* Sides */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (width / 2 - board / 2), height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[board, height, depth]} />
          <meshStandardMaterial color={wood} />
        </mesh>
      ))}
      {/* Top */}
      <mesh position={[0, height - board / 2, 0]} castShadow>
        <boxGeometry args={[width, board, depth]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      {/* Shelf boards + books */}
      {shelves.map((y, row) => (
        <group key={row} position={[0, y, 0]}>
          <mesh position={[0, -board / 2, 0]} receiveShadow castShadow>
            <boxGeometry args={[width - board * 2, board, depth]} />
            <meshStandardMaterial color={wood} />
          </mesh>
          {Array.from({ length: 7 }).map((_, i) => {
            const h = 0.38 + ((i * 7 + row * 3) % 5) * 0.03
            return (
              <mesh key={i} position={[-0.6 + i * 0.17 + (row % 2) * 0.05, h / 2 + 0.01, 0.05]} castShadow>
                <boxGeometry args={[0.13, h, 0.3]} />
                <meshStandardMaterial color={BOOK_COLORS[(i + row * 2) % BOOK_COLORS.length]} />
              </mesh>
            )
          })}
        </group>
      ))}
    </group>
  )
}

function Window() {
  return (
    <group position={[-2, 2.8, -half + 0.01]}>
      <mesh>
        <boxGeometry args={[2.2, 1.6, 0.08]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[2, 1.4]} />
        <meshStandardMaterial color="#7cc4fa" emissive="#38bdf8" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[0.06, 1.4, 0.02]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[2, 0.06, 0.02]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
    </group>
  )
}

function Plant({ position }: { position: [number, number, number] }) {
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

function Frame({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.1, 0.8, 0.05]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.95, 0.65]} />
        <meshStandardMaterial color="#fde68a" />
      </mesh>
    </group>
  )
}
