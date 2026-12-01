import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, type Group } from 'three'
import { Clickable } from './Clickable'
import { DOOR } from './layout'
import { BEIGE_DARK } from './retro'
import { useStore } from '../store'

// The door is the way "out" of the 3D room: a floppy disk, like the front door
// outside, that swings open and reveals the Quick View — a plain 2D page with
// everything on one screen.

const SLAB_DEPTH = 0.05
const FRONT = SLAB_DEPTH / 2
const FRAME = 0.08
/** Negative = swings into the room. */
const OPEN_ANGLE = -1.25

const LABEL_TEXT = new MeshStandardMaterial({ color: '#1f2937' })
LABEL_TEXT.userData.keepEmissive = true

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
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      ))}

      <Clickable label="Quick view — the 2D version" onSelect={openDoor} disabled={doorOpen}>
        {/* Slab pivots on its hinge (left edge) */}
        <group ref={slab} position={[-width / 2, 0, SLAB_DEPTH / 2 + 0.01]}>
          <group position={[width / 2, height / 2, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[width, height, SLAB_DEPTH]} />
              <meshStandardMaterial color="#2a3550" roughness={0.5} />
            </mesh>
            {/* Metal shutter with its window */}
            <mesh position={[0, 0.7, FRONT + 0.008]}>
              <boxGeometry args={[0.6, 0.7, 0.016]} />
              <meshStandardMaterial color="#c7cdd6" metalness={0.25} roughness={0.4} />
            </mesh>
            <mesh position={[-0.13, 0.7, FRONT + 0.018]}>
              <planeGeometry args={[0.15, 0.48]} />
              <meshStandardMaterial color="#4a3826" />
            </mesh>
            {/* Label */}
            <mesh position={[0, -0.2, FRONT + 0.003]}>
              <planeGeometry args={[0.85, 0.85]} />
              <meshStandardMaterial color="#f5efe0" />
            </mesh>
            <mesh position={[0, 0.17, FRONT + 0.004]}>
              <planeGeometry args={[0.85, 0.11]} />
              <meshStandardMaterial color="#d9534f" />
            </mesh>
            {/* Write-protect hole */}
            <mesh position={[-0.4, -0.98, FRONT + 0.003]}>
              <planeGeometry args={[0.1, 0.1]} />
              <meshStandardMaterial color="#0b0c12" />
            </mesh>
            <Suspense fallback={null}>
              <Text
                position={[0, -0.12, FRONT + 0.006]}
                fontSize={0.115}
                material={LABEL_TEXT}
                anchorX="center"
                anchorY="middle"
              >
                QUICK VIEW
              </Text>
              <Text
                position={[0, -0.28, FRONT + 0.006]}
                fontSize={0.06}
                material={LABEL_TEXT}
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
