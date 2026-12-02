import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { Quaternion, Vector3 } from 'three'
import { CHAIR, COLORS, DESK, FLOOR_Y, LAMP, M, MUG, RUG, WALLS } from './bedroomLayout'
import { makeDeskWood, makeFloorboards, makeRug } from './textures'

// The bedroom's furniture at real size: the floor and rug, the wooden desk
// with its drawer pedestal, an anglepoise desk lamp and a mug on it, and an
// office chair pushed back from the desk.

const noRaycast = () => null
const UP = new Vector3(0, 1, 0)

export function Furniture() {
  return (
    <group>
      <Floor />
      <Desk />
      <Lamp />
      <Mug />
      <Chair />
    </group>
  )
}

function Floor() {
  const boards = useMemo(() => makeFloorboards(WALLS.extent, WALLS.extent), [])
  const rug = useMemo(() => makeRug(), [])
  useEffect(
    () => () => {
      boards.dispose()
      rug.dispose()
    },
    [boards, rug],
  )
  return (
    <group>
      <mesh
        position={[WALLS.left + WALLS.extent / 2, FLOOR_Y, WALLS.back + WALLS.extent / 2]}
        rotation-x={-Math.PI / 2}
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[WALLS.extent, WALLS.extent]} />
        <meshStandardMaterial map={boards} roughness={0.8} />
      </mesh>
      <mesh position={[RUG.x, FLOOR_Y + 0.03, RUG.z]} rotation-x={-Math.PI / 2} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[RUG.width, RUG.depth]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>
    </group>
  )
}

function Desk() {
  const wood = useMemo(() => makeDeskWood(), [])
  useEffect(() => () => wood.dispose(), [wood])

  const width = DESK.right - DESK.left
  const depth = DESK.front - DESK.back
  const underside = DESK.y - DESK.thickness
  const legHeight = underside - FLOOR_Y
  const panel = 0.02 * M
  const pedestal = { width: 0.42 * M, left: DESK.right - 0.42 * M - panel }
  const drawerH = legHeight / 3

  return (
    <group>
      {/* Top */}
      <mesh
        position={[(DESK.left + DESK.right) / 2, DESK.y - DESK.thickness / 2, (DESK.front + DESK.back) / 2]}
        castShadow
        receiveShadow
        raycast={noRaycast}
      >
        <boxGeometry args={[width, DESK.thickness, depth]} />
        <meshStandardMaterial map={wood} roughness={0.6} />
      </mesh>
      {/* Left side panel and back panel */}
      <mesh position={[DESK.left + panel / 2, FLOOR_Y + legHeight / 2, (DESK.front + DESK.back) / 2]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[panel, legHeight, depth]} />
        <meshStandardMaterial color={COLORS.deskDark} roughness={0.7} />
      </mesh>
      <mesh position={[(DESK.left + DESK.right) / 2, underside - legHeight * 0.3, DESK.back + panel]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[width - panel * 2, legHeight * 0.6, panel]} />
        <meshStandardMaterial color={COLORS.deskDark} roughness={0.7} />
      </mesh>
      {/* Drawer pedestal on the right, three drawers with handles */}
      <mesh
        position={[pedestal.left + pedestal.width / 2, FLOOR_Y + legHeight / 2, (DESK.front + DESK.back) / 2]}
        castShadow
        receiveShadow
        raycast={noRaycast}
      >
        <boxGeometry args={[pedestal.width, legHeight, depth - panel]} />
        <meshStandardMaterial color={COLORS.desk} roughness={0.65} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const y = FLOOR_Y + drawerH * (i + 0.5)
        return (
          <group key={i} position={[pedestal.left + pedestal.width / 2, y, DESK.front - panel / 2]}>
            <mesh position-z={0.02} raycast={noRaycast}>
              <boxGeometry args={[pedestal.width - 0.3, drawerH - 0.3, 0.06]} />
              <meshStandardMaterial color={COLORS.deskDark} roughness={0.6} />
            </mesh>
            <mesh position-z={0.18} raycast={noRaycast}>
              <boxGeometry args={[1.2, 0.18, 0.2]} />
              <meshStandardMaterial color="#c9b37a" metalness={0.3} roughness={0.4} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/** A cylinder running from `a` to `b`. */
function Rod({ a, b, radius, color }: { a: Vector3; b: Vector3; radius: number; color: string }) {
  const { mid, length, rotation } = useMemo(() => {
    const dir = b.clone().sub(a)
    return {
      mid: a.clone().add(b).multiplyScalar(0.5),
      length: dir.length(),
      rotation: new Quaternion().setFromUnitVectors(UP, dir.normalize()),
    }
  }, [a, b])
  return (
    <mesh position={mid} quaternion={rotation} castShadow raycast={noRaycast}>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
    </mesh>
  )
}

/** A red anglepoise lamp (switched off: it's daytime), reaching right towards the PC. */
function Lamp() {
  const [bx, bz] = LAMP.base
  const base = useMemo(() => new Vector3(bx, DESK.y + 0.15, bz), [bx, bz])
  const elbow = useMemo(() => new Vector3(bx - 0.5, DESK.y + 0.33 * M, bz - 0.4), [bx, bz])
  const head = useMemo(() => new Vector3(bx + 2.4, DESK.y + 0.4 * M, bz + 1.6), [bx, bz])
  const shade = useMemo(() => {
    // Tilt the shade so it points down and towards the PC.
    const towards = new Vector3(0.55, -0.75, 0.35).normalize()
    return new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), towards)
  }, [])

  return (
    <group>
      <mesh position={[bx, DESK.y + 0.1, bz]} castShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.9, 1.0, 0.2, 32]} />
        <meshStandardMaterial color={COLORS.lamp} roughness={0.4} />
      </mesh>
      <Rod a={base} b={elbow} radius={0.09} color={COLORS.lamp} />
      <Rod a={elbow} b={head} radius={0.09} color={COLORS.lamp} />
      <mesh position={elbow} raycast={noRaycast}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color="#2b2b30" />
      </mesh>
      <group position={head} quaternion={shade}>
        <mesh position-y={-0.4} castShadow raycast={noRaycast}>
          <coneGeometry args={[0.85, 1.2, 28, 1, true]} />
          <meshStandardMaterial color={COLORS.lamp} roughness={0.4} side={2} />
        </mesh>
        <mesh position-y={-0.55} raycast={noRaycast}>
          <sphereGeometry args={[0.32, 16, 12]} />
          <meshStandardMaterial color="#f3ecd6" roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

function Mug() {
  const { x, z, radius, height } = MUG
  return (
    <group position={[x, DESK.y, z]} rotation-y={0.6}>
      <mesh position-y={height / 2} castShadow receiveShadow raycast={noRaycast}>
        <cylinderGeometry args={[radius, radius * 0.94, height, 32, 1, true]} />
        <meshStandardMaterial color={COLORS.mug} roughness={0.4} side={2} />
      </mesh>
      <mesh position-y={height - 0.12} rotation-x={-Math.PI / 2} raycast={noRaycast}>
        <circleGeometry args={[radius * 0.97, 32]} />
        <meshStandardMaterial color="#3a1f10" roughness={0.2} />
      </mesh>
      <mesh position={[radius + 0.15, height * 0.52, 0]} castShadow raycast={noRaycast}>
        <torusGeometry args={[0.26, 0.07, 10, 24]} />
        <meshStandardMaterial color={COLORS.mug} roughness={0.4} />
      </mesh>
    </group>
  )
}

/** A 90s office chair: five-star base on castors, gas lift, padded seat and back, armrests. */
function Chair() {
  const seatY = FLOOR_Y + 0.46 * M
  const fabric = COLORS.chair
  const frame = COLORS.chairFrame
  return (
    <group position={[CHAIR.x, 0, CHAIR.z]} rotation-y={CHAIR.rotationY}>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <mesh position={[0, FLOOR_Y + 0.6, 1.8]} castShadow raycast={noRaycast}>
            <boxGeometry args={[0.35, 0.3, 3.6]} />
            <meshStandardMaterial color={frame} roughness={0.5} />
          </mesh>
          <mesh position={[0, FLOOR_Y + 0.3, 3.5]} raycast={noRaycast}>
            <sphereGeometry args={[0.3, 12, 10]} />
            <meshStandardMaterial color="#111114" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, (FLOOR_Y + seatY) / 2, 0]} castShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.28, 0.35, seatY - FLOOR_Y - 0.5, 16]} />
        <meshStandardMaterial color={frame} metalness={0.4} roughness={0.35} />
      </mesh>
      <RoundedBox args={[6.4, 1.0, 6.2]} radius={0.4} position={[0, seatY, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={fabric} roughness={0.9} />
      </RoundedBox>
      {/* Back rest on a stem */}
      <mesh position={[0, seatY + 1.6, -3.0]} castShadow raycast={noRaycast}>
        <boxGeometry args={[0.6, 3.2, 0.4]} />
        <meshStandardMaterial color={frame} roughness={0.5} />
      </mesh>
      <RoundedBox args={[5.8, 6.2, 0.9]} radius={0.4} position={[0, seatY + 4.6, -3.2]} rotation-x={-0.08} castShadow>
        <meshStandardMaterial color={fabric} roughness={0.9} />
      </RoundedBox>
      {/* Armrests */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 3.3, seatY, -0.4]}>
          <mesh position-y={1.2} castShadow raycast={noRaycast}>
            <boxGeometry args={[0.35, 2.4, 0.35]} />
            <meshStandardMaterial color={frame} roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.45, 0.3]} castShadow raycast={noRaycast}>
            <boxGeometry args={[0.8, 0.35, 3.4]} />
            <meshStandardMaterial color={frame} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
