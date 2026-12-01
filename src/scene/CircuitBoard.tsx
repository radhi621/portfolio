import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instance, Instances, Text } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial, type Mesh } from 'three'
import { makeCircuitTextures, ROUTES, type Point } from './circuitFloor'
import { ROBOT_POSITION, ROOM_SIZE } from './layout'
import { CHIP, GOLD, PCB_EDGE, SOLDER } from './retro'
import { useStore } from '../store'
import { REDUCED_MOTION } from '../device'

// The floor: a circuit board with glowing traces, a gold edge connector along
// the front, small soldered parts, and the CPU that Bolt hovers over.

const half = ROOM_SIZE / 2
/** Trace glow with the room lights on / off. */
const GLOW = { on: 0.22, off: 0.9 }

export function CircuitBoard() {
  return (
    <group>
      <Board />
      <EdgeConnector />
      <Pulses />
      <SmallParts />
      <Cpu />
    </group>
  )
}

/** A box has one material per face (+x, -x, +y, -y, +z, -z); only the top gets the board. */
function Board() {
  const lightsOn = useStore((s) => s.lightsOn)
  const top = useRef<MeshStandardMaterial>(null)
  const { map, glow } = useMemo(() => makeCircuitTextures(), [])
  useEffect(
    () => () => {
      map.dispose()
      glow.dispose()
    },
    [map, glow],
  )

  useFrame(({ clock }, delta) => {
    if (!top.current) return
    const breathe = REDUCED_MOTION ? 1 : 1 + Math.sin(clock.elapsedTime * 1.4) * 0.15
    const target = (lightsOn ? GLOW.on : GLOW.off) * breathe
    top.current.emissiveIntensity = MathUtils.damp(top.current.emissiveIntensity, target, 5, delta)
  })

  return (
    <mesh position={[0, -0.1, 0]} receiveShadow>
      <boxGeometry args={[ROOM_SIZE, 0.2, ROOM_SIZE]} />
      {[0, 1, 2, 3, 4, 5].map((face) =>
        face === 2 ? (
          <meshStandardMaterial
            key={face}
            ref={top}
            attach="material-2"
            map={map}
            emissive="#ffffff"
            emissiveMap={glow}
            emissiveIntensity={GLOW.on}
            roughness={0.55}
          />
        ) : (
          <meshStandardMaterial key={face} attach={`material-${face}`} color={PCB_EDGE} />
        ),
      )}
    </mesh>
  )
}

/** Gold contacts along the board's front edge. */
function EdgeConnector() {
  const count = 42
  return (
    <Instances limit={count} frustumCulled={false}>
      <boxGeometry args={[0.15, 0.15, 0.02]} />
      <meshStandardMaterial color={GOLD} metalness={0.35} roughness={0.35} />
      {Array.from({ length: count }, (_, i) => (
        <Instance key={i} position={[(i - (count - 1) / 2) * 0.225, -0.1, half + 0.005]} />
      ))}
    </Instances>
  )
}

// --- Pulses ------------------------------------------------------------------

const PULSE_SPEED = 1.5
/** Pause between pulses on a bus, as distance travelled. */
const PULSE_GAP = 1.6

function segments(points: Point[]) {
  return points.slice(1).map((to, i) => {
    const from = points[i]
    return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) }
  })
}

const PATHS = ROUTES.map(({ points }) => {
  const parts = segments(points)
  return { parts, length: parts.reduce((sum, p) => sum + p.length, 0) }
})

/** Small lights that run from the CPU along each bus. */
function Pulses() {
  if (REDUCED_MOTION) return null
  return <MovingPulses />
}

function MovingPulses() {
  const dots = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => {
    PATHS.forEach(({ parts, length }, i) => {
      const dot = dots.current[i]
      if (!dot) return
      let distance = (clock.elapsedTime * PULSE_SPEED + i * 0.9) % (length + PULSE_GAP)
      dot.visible = distance < length
      for (const { from, to, length: part } of parts) {
        if (distance <= part) {
          const t = distance / part
          dot.position.set(from[0] + (to[0] - from[0]) * t, 0.03, from[1] + (to[1] - from[1]) * t)
          return
        }
        distance -= part
      }
    })
  })
  return (
    <>
      {PATHS.map((_, i) => (
        <mesh
          key={i}
          raycast={() => null}
          ref={(m) => {
            dots.current[i] = m
          }}
        >
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshBasicMaterial color="#c9ffe3" toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

// --- Parts -------------------------------------------------------------------

/** Surface-mount parts: x, z, rotation. Placed clear of the traces and furniture. */
const PARTS: [number, number, number][] = [
  [-2.6, 2.0, 0], [-3.2, 2.5, 1.57], [-2.2, -2.6, 0], [-2.2, -2.95, 0], [-1.1, -2.0, 1.57],
  [0.7, -2.4, 0], [0.7, -2.75, 0], [0.9, -3.5, 1.57], [0.3, -4.3, 0], [4.3, -1.3, 1.57],
  [3.5, -0.7, 0], [2.8, -0.9, 0], [-3.2, 4.4, 0], [-1.4, 4.35, 1.57], [-3.4, -4.2, 0],
  [-3.0, -4.5, 0], [1.2, 2.6, 0], [1.2, 2.95, 0],
]

function SmallParts() {
  return (
    <>
      <Instances limit={PARTS.length} frustumCulled={false} castShadow>
        <boxGeometry args={[0.2, 0.1, 0.14]} />
        <meshStandardMaterial color={CHIP} roughness={0.6} />
        {PARTS.map(([x, z, r], i) => (
          <Instance key={i} position={[x, 0.05, z]} rotation-y={r} />
        ))}
      </Instances>
      <Instances limit={PARTS.length * 2} frustumCulled={false}>
        <boxGeometry args={[0.06, 0.09, 0.145]} />
        <meshStandardMaterial color={SOLDER} roughness={0.4} />
        {PARTS.flatMap(([x, z, r], i) =>
          [-1, 1].map((side) => (
            <Instance
              key={`${i}${side}`}
              position={[x + Math.cos(r) * 0.12 * side, 0.045, z - Math.sin(r) * 0.12 * side]}
              rotation-y={r}
            />
          )),
        )}
      </Instances>
    </>
  )
}

const CPU = { socket: 2.5, lid: 1.9, pins: 16 }
const CPU_TEXT = new MeshStandardMaterial({ color: '#4b5058' })

/** The CPU: dark package, gold pads around the rim, and a metal lid under Bolt's dock. */
function Cpu() {
  const pads = useMemo(() => {
    const list: { x: number; z: number; r: number }[] = []
    const edge = CPU.socket / 2 - 0.12
    for (let i = 0; i < CPU.pins; i++) {
      const along = ((i + 0.5) / CPU.pins - 0.5) * (CPU.socket - 0.4)
      for (const side of [-1, 1]) {
        list.push({ x: along, z: side * edge, r: 0 })
        list.push({ x: side * edge, z: along, r: Math.PI / 2 })
      }
    }
    return list
  }, [])

  return (
    <group position={ROBOT_POSITION}>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[CPU.socket, 0.03, CPU.socket]} />
        <meshStandardMaterial color={CHIP} roughness={0.6} />
      </mesh>
      <Instances limit={pads.length} frustumCulled={false}>
        <boxGeometry args={[0.07, 0.012, 0.14]} />
        <meshStandardMaterial color={GOLD} metalness={0.35} roughness={0.35} />
        {pads.map((p, i) => (
          <Instance key={i} position={[p.x, 0.034, p.z]} rotation-y={p.r} />
        ))}
      </Instances>
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[CPU.lid, 0.05, CPU.lid]} />
        <meshStandardMaterial color="#a9aeb6" metalness={0.25} roughness={0.45} />
      </mesh>
      <Suspense fallback={null}>
        <Text
          position={[0, 0.053, 0.8]}
          rotation-x={-Math.PI / 2}
          fontSize={0.13}
          letterSpacing={0.1}
          material={CPU_TEXT}
          anchorX="center"
          anchorY="middle"
        >
          BOLT-1 CPU
        </Text>
      </Suspense>
    </group>
  )
}
