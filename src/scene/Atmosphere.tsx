import { Sparkles } from '@react-three/drei'
import { useStore } from '../store'

// Floating particles: warm dust motes in daylight, glowing fireflies at night.
// They must not be raycastable: the room-sized particle cloud would otherwise
// sit in front of every object and get in the way of hover/click raycasts.

const noRaycast = () => null

export function Atmosphere() {
  const lightsOn = useStore((s) => s.lightsOn)
  return lightsOn ? (
    <Sparkles
      key="dust"
      raycast={noRaycast}
      count={70}
      scale={[9, 3.5, 9]}
      position={[0, 2, 0]}
      size={2.2}
      speed={0.15}
      opacity={0.35}
      color="#fff1cf"
      noise={0.5}
    />
  ) : (
    <Sparkles
      key="fireflies"
      raycast={noRaycast}
      count={40}
      scale={[8, 3, 8]}
      position={[0, 1.8, 0]}
      size={4.5}
      speed={0.3}
      opacity={0.85}
      color="#bef264"
      noise={1.2}
    />
  )
}
