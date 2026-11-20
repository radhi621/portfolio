import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, type Group } from 'three'
import { Clickable } from './Clickable'
import { DOOR } from './layout'
import { useStore } from '../store'

// The door is the way "out" of the 3D room: it swings open and reveals the
// Quick View — a plain 2D page with everything on one screen.

const SLAB_DEPTH = 0.05
const FRAME = 0.08
/** Negative = swings into the room. */
const OPEN_ANGLE = -1.25

const SIGN_MATERIAL = new MeshStandardMaterial({ color: '#1f2937' })
SIGN_MATERIAL.userData.keepEmissive = true

export function Door() {
  const { position, width, height } = DOOR
  const doorOpen = useStore((s) => s.doorOpen)
  const openDoor = useStore((s) => s.openDoor)
  const slab = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!slab.current) return
    slab.current.rotation.y = MathUtils.damp(slab.current.rotation.y, doorOpen ? OPEN_ANGLE : 0, 6, delta)
  })

  return (
    // Local +z faces into the room (+x); local x runs along the wall.
    <group position={[position.x + 0.02, 0, position.z]} rotation-y={Math.PI / 2}>
      {/* Dark doorway, revealed when the door opens */}
      <mesh position={[0, height / 2, 0.005]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#0b0c12" />
      </mesh>

      {/* Frame */}
      {[
        { pos: [-width / 2 - FRAME / 2, height / 2, 0.04], size: [FRAME, height, 0.08] },
        { pos: [width / 2 + FRAME / 2, height / 2, 0.04], size: [FRAME, height, 0.08] },
        { pos: [0, height + FRAME / 2, 0.04], size: [width + FRAME * 2, FRAME, 0.08] },
      ].map((p, i) => (
        <mesh key={i} position={p.pos as [number, number, number]} castShadow>
          <boxGeometry args={p.size as [number, number, number]} />
          <meshStandardMaterial color="#f3ede4" />
        </mesh>
      ))}

      <Clickable label="Quick view — the 2D version" onSelect={openDoor} disabled={doorOpen}>
        {/* Slab pivots on its hinge (left edge) */}
        <group ref={slab} position={[-width / 2, 0, SLAB_DEPTH / 2 + 0.01]}>
          <group position={[width / 2, height / 2, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[width, height, SLAB_DEPTH]} />
              <meshStandardMaterial color="#7a5235" roughness={0.7} />
            </mesh>
            {/* Raised panels */}
            {[0.45, -0.35].map((y) => (
              <mesh key={y} position={[0, y, SLAB_DEPTH / 2 + 0.006]}>
                <boxGeometry args={[width - 0.3, y > 0 ? 0.7 : 0.9, 0.012]} />
                <meshStandardMaterial color="#8a6040" roughness={0.7} />
              </mesh>
            ))}
            {/* Knob */}
            <mesh position={[width / 2 - 0.1, -0.08, SLAB_DEPTH / 2 + 0.04]} castShadow>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshStandardMaterial color="#d4a017" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Sign */}
            <mesh position={[0, 0.45, SLAB_DEPTH / 2 + 0.014]}>
              <planeGeometry args={[0.6, 0.26]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <Suspense fallback={null}>
              <Text
                position={[0, 0.48, SLAB_DEPTH / 2 + 0.016]}
                fontSize={0.075}
                material={SIGN_MATERIAL}
                anchorX="center"
                anchorY="middle"
              >
                QUICK VIEW
              </Text>
              <Text
                position={[0, 0.39, SLAB_DEPTH / 2 + 0.016]}
                fontSize={0.042}
                material={SIGN_MATERIAL}
                anchorX="center"
                anchorY="middle"
              >
                in a hurry? exit here
              </Text>
            </Suspense>
          </group>
        </group>
      </Clickable>
    </group>
  )
}
