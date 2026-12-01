import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { MathUtils, type Group } from 'three'
import { Clickable } from './Clickable'
import { LIGHT_SWITCH_POSITION } from './layout'
import { useStore } from '../store'

// Wall switch: click it from anywhere to toggle the room lights.
// The rocker tips up (on) or down (off).

const PLATE = { width: 0.24, height: 0.36, depth: 0.025 }
const ROCKER_TILT = 0.28

export function LightSwitch() {
  const lightsOn = useStore((s) => s.lightsOn)
  const toggleLights = useStore((s) => s.toggleLights)
  const rocker = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!rocker.current) return
    const target = lightsOn ? -ROCKER_TILT : ROCKER_TILT
    rocker.current.rotation.x = MathUtils.damp(rocker.current.rotation.x, target, 18, delta)
  })

  return (
    <group position={[LIGHT_SWITCH_POSITION.x, LIGHT_SWITCH_POSITION.y, LIGHT_SWITCH_POSITION.z + PLATE.depth / 2]}>
      <Clickable label={lightsOn ? 'Turn the lights off' : 'Turn the lights on'} onSelect={toggleLights}>
        {/* Wall plate */}
        <RoundedBox args={[PLATE.width, PLATE.height, PLATE.depth]} radius={0.01} castShadow>
          <meshStandardMaterial color="#2a2722" roughness={0.6} />
        </RoundedBox>
        {/* Recess around the rocker */}
        <mesh position={[0, 0, PLATE.depth / 2 + 0.001]}>
          <planeGeometry args={[0.11, 0.19]} />
          <meshStandardMaterial color="#14120f" />
        </mesh>
        {/* Rocker */}
        <group ref={rocker} position={[0, 0, PLATE.depth / 2 + 0.012]}>
          <RoundedBox args={[0.09, 0.17, 0.03]} radius={0.008}>
            <meshStandardMaterial color="#c0392b" roughness={0.45} />
          </RoundedBox>
          {/* Little indicator dot that glows in the dark, so it's findable at night */}
          <mesh position={[0, 0.055, 0.016]}>
            <circleGeometry args={[0.016, 16]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={lightsOn ? 0.2 : 2.5}
              userData={{ keepEmissive: true }}
            />
          </mesh>
        </group>
      </Clickable>
    </group>
  )
}
