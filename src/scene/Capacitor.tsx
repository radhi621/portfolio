import { SOLDER } from './retro'

interface CapacitorProps {
  position?: [number, number, number]
  radius: number
  height: number
  color: string
}

/** An electrolytic capacitor: plastic sleeve, pale stripe, scored metal top. */
export function Capacitor({ position, radius, height, color }: CapacitorProps) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 28]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      {/* Polarity stripe, facing the open side of the room */}
      <mesh position={[0, height / 2, 0]} rotation-y={0.4}>
        <cylinderGeometry args={[radius + 0.004, radius + 0.004, height * 0.96, 10, 1, true, 0, 0.6]} />
        <meshStandardMaterial color="#cfd4da" roughness={0.6} />
      </mesh>
      <mesh position={[0, height + 0.006, 0]}>
        <cylinderGeometry args={[radius * 0.88, radius * 0.88, 0.012, 28]} />
        <meshStandardMaterial color={SOLDER} metalness={0.25} roughness={0.4} />
      </mesh>
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} position={[0, height + 0.013, 0]} rotation-y={r}>
          <boxGeometry args={[radius * 1.3, 0.004, 0.015]} />
          <meshStandardMaterial color="#70757c" />
        </mesh>
      ))}
    </group>
  )
}
