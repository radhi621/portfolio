import { PENDANT_BULB, WALL_HEIGHT } from './layout'

// Pendant light hanging from the ceiling (the ceiling itself is cut away, as
// in a diorama). This is the light the wall switch controls; its light and
// bulb glow live in Lights.tsx.

export function Pendant() {
  const cordTop = WALL_HEIGHT + 0.4
  const shadeTop = PENDANT_BULB.y + 0.2
  const cordLength = cordTop - shadeTop
  return (
    <group position={[PENDANT_BULB.x, 0, PENDANT_BULB.z]}>
      {/* Cord */}
      <mesh position={[0, shadeTop + cordLength / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, cordLength, 6]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      {/* Canopy where it meets the ceiling */}
      <mesh position={[0, cordTop, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      {/* Dome shade */}
      <mesh position={[0, PENDANT_BULB.y + 0.02, 0]} castShadow>
        <sphereGeometry args={[0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#14532d" side={2} metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, shadeTop + 0.1, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.1, 12]} />
        <meshStandardMaterial color="#14532d" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
}
