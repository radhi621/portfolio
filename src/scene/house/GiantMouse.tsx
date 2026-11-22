import { useMemo } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'
import { Clickable } from '../Clickable'
import { useStore } from '../../store'
import { BEIGE, BEIGE_DARK, CASE, MOUSE_POSITION } from './houseLayout'

// A giant mouse resting beside the house, plugged into the case. Clicking it
// opens the Quick View (the plain 2D page), like the door inside the room.

export function GiantMouse() {
  const openQuickView = useStore((s) => s.openQuickView)

  // Cable from the back of the mouse, along the ground, into the case's side.
  const cable = useMemo(() => {
    const m = MOUSE_POSITION
    return new CatmullRomCurve3([
      new Vector3(m.x, 0.2, m.z - 1.05),
      new Vector3(m.x - 0.1, 0.1, m.z - 1.7),
      new Vector3(m.x - 0.6, 0.1, m.z - 2.3),
      new Vector3(CASE.width / 2 + 0.05, 0.5, m.z - 2.6),
    ])
  }, [])

  return (
    <group>
      <Clickable label="Quick view — the 2D version" onSelect={openQuickView}>
        <group position={MOUSE_POSITION} rotation-y={-0.25}>
          {/* Body: a squashed sphere */}
          <mesh position={[0, 0.32, 0]} scale={[0.78, 0.4, 1.12]} castShadow receiveShadow>
            <sphereGeometry args={[1, 40, 24]} />
            <meshStandardMaterial color={BEIGE} roughness={0.75} />
          </mesh>
          {/* Groove between the two buttons */}
          <mesh position={[0, 0.66, -0.5]} rotation-x={-0.35}>
            <boxGeometry args={[0.03, 0.05, 0.7]} />
            <meshStandardMaterial color="#8f8672" />
          </mesh>
          {/* Scroll wheel */}
          <mesh position={[0, 0.7, -0.42]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.1, 0.1, 0.07, 20]} />
            <meshStandardMaterial color="#3f3b33" />
          </mesh>
        </group>
      </Clickable>

      <mesh castShadow>
        <tubeGeometry args={[cable, 48, 0.06, 10, false]} />
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.7} />
      </mesh>
    </group>
  )
}
