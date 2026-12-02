import { Suspense } from 'react'
import { RoundedBox, Text } from '@react-three/drei'
import { MeshStandardMaterial } from 'three'
import { profile } from '../data/profile'
import { ROOM_SIZE } from './layout'
import { BEIGE_DARK } from './retro'

// A maker's badge high on the back wall, like the label on a computer case:
// rainbow stripes, your name and your role. It introduces you from the room's
// overview (outside, the PC's screen and monitor badge do that).

const PLATE = { width: 3.6, height: 0.66, depth: 0.04 }
const POSITION: [number, number, number] = [0, 4.4, -ROOM_SIZE / 2 + 0.03]
/** Text is sized to fit; this much plate width is available for it. */
const TEXT_WIDTH = 2.75
/** Rough width of one capital letter, as a fraction of the font size. */
const CHAR_WIDTH = 0.68

const NAME_TEXT = new MeshStandardMaterial({ color: '#f1ead6', roughness: 0.6 })
const ROLE_TEXT = new MeshStandardMaterial({ color: '#b5aa8d', roughness: 0.6 })

const fit = (text: string, max: number) => Math.min(max, TEXT_WIDTH / (text.length * CHAR_WIDTH))

export function NamePlate() {
  const name = profile.name.toUpperCase()
  const role = profile.role.toUpperCase()
  const front = PLATE.depth / 2 + 0.003
  const left = -PLATE.width / 2

  return (
    <group position={POSITION}>
      <RoundedBox args={[PLATE.width + 0.1, PLATE.height + 0.1, PLATE.depth]} radius={0.03} position-z={-0.004}>
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.7} />
      </RoundedBox>
      <mesh position-z={PLATE.depth / 2 + 0.001}>
        <planeGeometry args={[PLATE.width, PLATE.height]} />
        <meshStandardMaterial color="#2a2722" roughness={0.5} />
      </mesh>

      {/* Rainbow stripes, like the badge on the PC outside */}
      {['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].map((color, i) => (
        <mesh key={color} position={[left + 0.22 + i * 0.1, 0, front]}>
          <planeGeometry args={[0.07, PLATE.height - 0.16]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}

      <Suspense fallback={null}>
        <Text
          position={[left + 0.7, 0.09, front]}
          fontSize={fit(name, 0.26)}
          letterSpacing={0.08}
          material={NAME_TEXT}
          anchorX="left"
          anchorY="middle"
        >
          {name}
        </Text>
        <Text
          position={[left + 0.7, -0.17, front]}
          fontSize={fit(role, 0.15)}
          letterSpacing={0.12}
          material={ROLE_TEXT}
          anchorX="left"
          anchorY="middle"
        >
          {role}
        </Text>
      </Suspense>
    </group>
  )
}
