import { PENDANT_BULB, WALL_HEIGHT } from './layout'
import { BEIGE } from './retro'

// The room light: a power connector hanging from its four wires (the ceiling
// is cut away, as in a diorama). This is the light the wall switch controls;
// its light and bulb glow live in Lights.tsx.

const WIRES = ['#d9b72f', '#1c1c1f', '#1c1c1f', '#b3362b']
const PLUG = { width: 0.72, height: 0.3, depth: 0.28 }

export function Pendant() {
  const top = WALL_HEIGHT + 0.4
  const plugY = PENDANT_BULB.y + 0.07 + PLUG.height / 2
  const wireBottom = plugY + PLUG.height / 2
  const length = top - wireBottom
  return (
    <group position={[PENDANT_BULB.x, 0, PENDANT_BULB.z]}>
      {WIRES.map((color, i) => (
        <mesh key={i} position={[(i - 1.5) * 0.16, wireBottom + length / 2, 0]}>
          <cylinderGeometry args={[0.028, 0.028, length, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, plugY, 0]} castShadow>
        <boxGeometry args={[PLUG.width, PLUG.height, PLUG.depth]} />
        <meshStandardMaterial color={BEIGE} roughness={0.6} />
      </mesh>
      {/* Rim around the socket, where the bulb sits */}
      <mesh position={[0, plugY - PLUG.height / 2, 0]}>
        <boxGeometry args={[PLUG.width + 0.06, 0.06, PLUG.depth + 0.06]} />
        <meshStandardMaterial color={BEIGE} roughness={0.6} />
      </mesh>
    </group>
  )
}
