import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import { MeshStandardMaterial, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { profile } from '../../data/profile'
import {
  BEIGE,
  BEIGE_DARK,
  CASE,
  CASE_FRONT_Z,
  CHIMNEY,
  CHIMNEY_HEIGHT,
  MONITOR,
  MONITOR_FRONT_Z,
  NECK,
  SCREEN,
  SCREEN_CENTER,
} from './houseLayout'
import { createTerminal } from './terminalTexture'

// The house body: a beige computer case as the ground floor and a chunky CRT
// monitor as the upper floor, with a terminal typing on its screen, a cooling
// fan on the side and a cable "chimney" puffing pixel smoke.

const SLOT = '#3b372f'

const BADGE_TEXT = new MeshStandardMaterial({ color: '#4b4436' })
BADGE_TEXT.userData.keepEmissive = true

export function RetroHouse() {
  return (
    <group>
      <ComputerCase />
      <Monitor />
      <Chimney />
    </group>
  )
}

// --- Ground floor ------------------------------------------------------------

function ComputerCase() {
  const front = CASE_FRONT_Z + 0.005
  return (
    <group>
      <RoundedBox
        args={[CASE.width, CASE.height, CASE.depth]}
        radius={0.12}
        position={[0, CASE.height / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={BEIGE} roughness={0.85} />
      </RoundedBox>

      {/* Plinth band along the bottom of the front */}
      <mesh position={[0, 0.14, front]}>
        <boxGeometry args={[CASE.width - 0.2, 0.22, 0.02]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>

      {/* Vent grooves, front right */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[2.05, 0.95 + i * 0.17, front]}>
          <boxGeometry args={[1.3, 0.06, 0.02]} />
          <meshStandardMaterial color={SLOT} />
        </mesh>
      ))}

      {/* Power button + LED */}
      <mesh position={[2.45, 2.25, front + 0.02]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 24]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>
      <mesh position={[2.05, 2.25, front + 0.01]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#4ade80" toneMapped={false} />
      </mesh>

      {/* Retro rainbow badge */}
      {['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].map((c, i) => (
        <mesh key={c} position={[1.75 + i * 0.08, 2.25, front]}>
          <boxGeometry args={[0.06, 0.26, 0.02]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}

      <SideFan />
    </group>
  )
}

/** A big cooling fan on the right side of the case, slowly spinning. */
function SideFan() {
  const blades = useRef<Group>(null)
  useFrame((_, delta) => {
    if (blades.current) blades.current.rotation.z -= delta * 2.2
  })
  const x = CASE.width / 2 + 0.01
  return (
    // Local +z faces out of the right side (+x).
    <group position={[x, 1.45, 0.3]} rotation-y={Math.PI / 2}>
      <mesh position={[0, 0, 0.005]}>
        <circleGeometry args={[0.85, 40]} />
        <meshStandardMaterial color="#26231d" />
      </mesh>
      <group ref={blades} position={[0, 0, 0.03]}>
        {/* Five blades around the hub, each pitched a little */}
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation-z={(i / 5) * Math.PI * 2}>
            <mesh position={[0, 0.42, 0]} rotation-y={0.35}>
              <boxGeometry args={[0.2, 0.62, 0.02]} />
              <meshStandardMaterial color="#8f8672" />
            </mesh>
          </group>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 20]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      </group>
      {/* Grille rings */}
      {[0.4, 0.62, 0.85].map((r) => (
        <mesh key={r} position={[0, 0, 0.07]}>
          <torusGeometry args={[r, 0.025, 8, 48]} />
          <meshStandardMaterial color={BEIGE_DARK} />
        </mesh>
      ))}
    </group>
  )
}

// --- Upper floor -------------------------------------------------------------

function Monitor() {
  const terminal = useMemo(() => createTerminal(), [])
  useEffect(() => () => terminal.texture.dispose(), [terminal])
  useFrame(({ clock }) => terminal.update(clock.elapsedTime))

  const frontZ = MONITOR_FRONT_Z
  return (
    <group>
      {/* Neck between the case and the monitor */}
      <mesh position={[0, CASE.height + NECK.height / 2, MONITOR.z]} castShadow>
        <boxGeometry args={[NECK.width, NECK.height, NECK.depth]} />
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.85} />
      </mesh>

      {/* Front shell */}
      <RoundedBox
        args={[MONITOR.width, MONITOR.height, MONITOR.depth]}
        radius={0.18}
        position={[0, MONITOR.y + MONITOR.height / 2, MONITOR.z]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={BEIGE} roughness={0.85} />
      </RoundedBox>

      {/* The tube's bulky back, tapering away */}
      <RoundedBox
        args={[MONITOR.width * 0.72, MONITOR.height * 0.74, 1.5]}
        radius={0.2}
        position={[0, MONITOR.y + MONITOR.height * 0.47, MONITOR.z - MONITOR.depth / 2 - 0.65]}
        castShadow
      >
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.85} />
      </RoundedBox>

      {/* Screen bezel + glowing screen */}
      <mesh position={[SCREEN_CENTER.x, SCREEN_CENTER.y, frontZ + 0.01]}>
        <boxGeometry args={[SCREEN.width + 0.24, SCREEN.height + 0.24, 0.04]} />
        <meshStandardMaterial color="#5c5545" roughness={0.6} />
      </mesh>
      <mesh position={SCREEN_CENTER}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={terminal.texture} toneMapped={false} />
      </mesh>

      {/* Name badge and knobs on the chin below the screen */}
      <Suspense fallback={null}>
        <Text
          position={[-1.6, MONITOR.y + 0.27, frontZ + 0.005]}
          fontSize={0.17}
          letterSpacing={0.12}
          material={BADGE_TEXT}
          anchorX="left"
          anchorY="middle"
        >
          {profile.name.toUpperCase()}
        </Text>
      </Suspense>
      {[1.75, 2.05].map((x) => (
        <mesh key={x} position={[x, MONITOR.y + 0.27, frontZ + 0.03]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 16]} />
          <meshStandardMaterial color="#5c5545" />
        </mesh>
      ))}
    </group>
  )
}

// --- Chimney -----------------------------------------------------------------

const PUFFS = 9

/** A thick cable rising from the back of the monitor, puffing pixel smoke. */
function Chimney() {
  const puffs = useRef<(Mesh | null)[]>([])
  const top = CHIMNEY.y + CHIMNEY_HEIGHT

  useFrame(({ clock }) => {
    puffs.current.forEach((puff, i) => {
      if (!puff) return
      const phase = (clock.elapsedTime * 0.22 + i / PUFFS) % 1
      puff.position.set(
        CHIMNEY.x + Math.sin(phase * 5 + i) * 0.25 + phase * 0.6,
        top + 0.2 + phase * 2.4,
        CHIMNEY.z + Math.cos(phase * 4 + i) * 0.15,
      )
      puff.scale.setScalar(0.6 + phase * 1.2)
      puff.rotation.set(phase * 2, phase * 3, 0)
      ;(puff.material as MeshBasicMaterial).opacity = Math.sin(phase * Math.PI) * 0.6
    })
  })

  return (
    <group>
      <mesh position={[CHIMNEY.x, CHIMNEY.y + CHIMNEY_HEIGHT / 2, CHIMNEY.z]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, CHIMNEY_HEIGHT, 16]} />
        <meshStandardMaterial color="#3f3b33" roughness={0.6} />
      </mesh>
      {/* Plug-shaped cap */}
      <mesh position={[CHIMNEY.x, top + 0.08, CHIMNEY.z]} castShadow>
        <boxGeometry args={[0.55, 0.18, 0.4]} />
        <meshStandardMaterial color="#57524a" />
      </mesh>
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            puffs.current[i] = m
          }}
        >
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshBasicMaterial color="#e5e7eb" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}
