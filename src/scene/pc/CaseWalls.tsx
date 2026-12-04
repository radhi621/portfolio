import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, MathUtils, RepeatWrapping, SRGBColorSpace } from 'three'
import { BOARD, CASE_IN, FAN_DEPTH, FRONT_FANS, REAR_FAN, WALL } from './caseLayout'
import { Fan } from './Fan'
import { COLORS } from './palette'
import { Clickable } from '../Clickable'
import { useStore } from '../../store'

// The inside faces of the case: the motherboard tray (with rubber cable
// grommets), the rear wall (I/O cut-out, slot covers and the exhaust fan) and
// the front wall (perforated, with three intake fans). The roof is mostly
// hidden by the radiator. The glass side is left open.
// The exhaust fan is the way out: click it and it spins up and blows you out
// to the Quick View.

const LENGTH = CASE_IN.front - CASE_IN.rear
const DEPTH = CASE_IN.glass - CASE_IN.tray
const MID_Z = (CASE_IN.glass + CASE_IN.tray) / 2
const INNER_REAR = CASE_IN.rear + 0.02
const INNER_FRONT = CASE_IN.front - 0.02

export function CaseWalls({ live }: { live: boolean }) {
  const mesh = useMemo(() => makeMeshTexture(DEPTH, CASE_IN.top), [])
  useEffect(() => () => mesh.dispose(), [mesh])

  return (
    <group>
      {/* Motherboard tray */}
      <mesh position={[0, CASE_IN.top / 2, CASE_IN.tray + 0.02]} receiveShadow>
        <planeGeometry args={[LENGTH, CASE_IN.top]} />
        <meshStandardMaterial color="#1b1e23" roughness={0.6} metalness={0.35} />
      </mesh>
      {/* Rubber grommets for the cables, right of the board */}
      {[16, 27, 38].map((y) => (
        <RoundedBox key={y} args={[1.3, 4.2, 0.3]} radius={0.5} position={[BOARD.right + 0.9, y, CASE_IN.tray + 0.15]}>
          <meshStandardMaterial color="#0d0e11" roughness={0.9} />
        </RoundedBox>
      ))}

      {/* Roof */}
      <mesh position={[0, CASE_IN.top - 0.02, MID_Z]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[LENGTH, DEPTH]} />
        <meshStandardMaterial color="#14161a" roughness={0.7} side={2} />
      </mesh>

      {/* Rear wall: I/O cut-out and PCIe slot covers */}
      <group position={[INNER_REAR, 0, 0]} rotation-y={Math.PI / 2}>
        <mesh position={[-MID_Z, CASE_IN.top / 2, 0]}>
          <planeGeometry args={[DEPTH, CASE_IN.top]} />
          <meshStandardMaterial color="#1b1e23" roughness={0.6} metalness={0.35} />
        </mesh>
        <mesh position={[-(BOARD.z + 2), BOARD.top - 8, 0.02]}>
          <planeGeometry args={[3.4, 15.8]} />
          <meshStandardMaterial color={COLORS.deep} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[-(MID_Z - 2), 13 + i * 2, 0.03]}>
            <planeGeometry args={[DEPTH - 6, 1.4]} />
            <meshStandardMaterial color="#2a2e35" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <ExhaustFan live={live} />

      {/* Front wall: perforated steel behind three intake fans */}
      <mesh position={[INNER_FRONT, CASE_IN.top / 2, MID_Z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[DEPTH, CASE_IN.top]} />
        <meshStandardMaterial map={mesh} roughness={0.6} metalness={0.4} />
      </mesh>
      {FRONT_FANS.map((y, i) => (
        <Fan
          key={y}
          hue={i * 0.08}
          position={[CASE_IN.front - WALL - FAN_DEPTH / 2, y, MID_Z]}
          rotation={[0, Math.PI / 2, 0]}
        />
      ))}
    </group>
  )
}

/** Turns per second: idle, and flat out while blowing the visitor out. */
const EXHAUST = { idle: 1.2, exit: 9 }

function ExhaustFan({ live }: { live: boolean }) {
  const exitOpen = useStore((s) => s.exitOpen)
  const openExit = useStore((s) => s.openExit)
  const speed = useRef(EXHAUST.idle)
  useFrame((_, delta) => {
    speed.current = MathUtils.damp(speed.current, exitOpen ? EXHAUST.exit : EXHAUST.idle, 3, delta)
  })
  const fan = (
    <Fan
      hue={0.9}
      speedRef={speed}
      position={[CASE_IN.rear + WALL + FAN_DEPTH / 2, REAR_FAN.y, REAR_FAN.z]}
      rotation={[0, Math.PI / 2, 0]}
    />
  )
  return live ? (
    <Clickable label="Exhaust fan — out to Quick View" onSelect={openExit} disabled={exitOpen}>
      {fan}
    </Clickable>
  ) : (
    fan
  )
}

/** Perforated steel: dark plate with round holes in a staggered grid, 8 mm pitch. */
function makeMeshTexture(width: number, height: number) {
  const tile = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = tile
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#24272d'
  ctx.fillRect(0, 0, tile, tile)
  ctx.fillStyle = '#07080a'
  for (const [x, y] of [
    [tile / 4, tile / 4],
    [(tile * 3) / 4, (tile * 3) / 4],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, tile * 0.17, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(width / 0.8, height / 0.8)
  texture.anisotropy = 8
  return texture
}
