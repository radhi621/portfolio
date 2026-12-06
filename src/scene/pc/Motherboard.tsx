import { Suspense, useEffect, useMemo } from 'react'
import { RoundedBox, Text } from '@react-three/drei'
import { TEXT_FONT } from '../fonts'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { BOARD, GPU, PUMP, RAM } from './caseLayout'
import { COLORS, labelMaterial } from './palette'
import { rgbGlow } from './rgb'
import { profile } from '../../data/profile'

// A black ATX motherboard standing on the tray: printed circuit texture,
// finned VRM heatsinks round the CPU, a rear-I/O cover with a light strip,
// four DIMM slots, PCIe slots (the top one feeding the vertical GPU through a
// riser cable), M.2 heatsinks and the 24-pin power connector.

const W = BOARD.right - BOARD.left
const H = BOARD.top - BOARD.bottom
const CX = (BOARD.left + BOARD.right) / 2
const CY = (BOARD.bottom + BOARD.top) / 2
/** Front face of the PCB. */
const FACE = BOARD.z + 0.08

const IO_STRIP = rgbGlow(0.15)
const BRAND = labelMaterial('#a7b0bc')

export function Motherboard() {
  const texture = useMemo(() => makeBoardTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group>
      {/* The PCB itself */}
      <mesh position={[CX, CY, BOARD.z]} receiveShadow>
        <boxGeometry args={[W, H, 0.16]} />
        <meshStandardMaterial map={texture} roughness={0.55} metalness={0.15} />
      </mesh>

      {/* Rear-I/O cover, standing over the left edge, with a light strip and the board's name */}
      <group position={[BOARD.left + 2.2, BOARD.top - 9, FACE + 1.9]}>
        <RoundedBox args={[4.2, 17.6, 3.8]} radius={0.35} castShadow>
          <meshStandardMaterial color={COLORS.heatsink} roughness={0.35} metalness={0.7} />
        </RoundedBox>
        <mesh position={[1.4, 0, 1.91]} material={IO_STRIP}>
          <planeGeometry args={[0.25, 15]} />
        </mesh>
        <Suspense fallback={null}>
          <Text font={TEXT_FONT}
            position={[-0.3, 0, 1.92]}
            rotation-z={Math.PI / 2}
            fontSize={0.9}
            letterSpacing={0.25}
            material={BRAND}
            anchorX="center"
            anchorY="middle"
          >
            BOLT·X
          </Text>
        </Suspense>
      </group>

      {/* Finned VRM heatsink above the CPU */}
      <group position={[-10.5, BOARD.top - 4.2, FACE + 1.5]}>
        <RoundedBox args={[13, 3.6, 3]} radius={0.3} castShadow>
          <meshStandardMaterial color={COLORS.heatsink} roughness={0.35} metalness={0.7} />
        </RoundedBox>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[-5.5 + i, 0, 1.52]}>
            <planeGeometry args={[0.35, 2.8]} />
            <meshStandardMaterial color={COLORS.deep} />
          </mesh>
        ))}
      </group>

      {/* CPU socket frame, peeking out round the pump */}
      <mesh position={[PUMP.x, PUMP.y, FACE + 0.15]}>
        <boxGeometry args={[8.6, 8.6, 0.3]} />
        <meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.35} />
      </mesh>

      {/* DIMM slots with their latches */}
      {RAM.x.map((x) => (
        <group key={x} position={[x, RAM.y, FACE + 0.4]}>
          <mesh>
            <boxGeometry args={[0.75, RAM.length + 1.2, 0.8]} />
            <meshStandardMaterial color="#202329" roughness={0.6} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, s * (RAM.length / 2 + 0.9), 0.3]}>
              <boxGeometry args={[0.8, 0.9, 1.4]} />
              <meshStandardMaterial color="#2c3038" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 24-pin power connector at the right edge, its sleeved cable vanishing into a grommet */}
      <group position={[BOARD.right - 0.7, RAM.y - 2, FACE + 0.7]}>
        <mesh>
          <boxGeometry args={[1.3, 6.4, 1.4]} />
          <meshStandardMaterial color="#16181c" roughness={0.6} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[1.3, -2.9 + i * 0.53, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.24, 0.24, 1.6, 8]} />
            <meshStandardMaterial color={COLORS.cable} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* PCIe slots (steel-reinforced top slot) and M.2 heatsinks, mostly behind the GPU */}
      {[GPU.top - 1.5, GPU.top - 8].map((y, i) => (
        <mesh key={y} position={[-11, y, FACE + 0.4]}>
          <boxGeometry args={[17, 0.8, 0.8]} />
          <meshStandardMaterial
            color={i === 0 ? '#9aa1aa' : '#202329'}
            metalness={i === 0 ? 0.8 : 0}
            roughness={0.4}
          />
        </mesh>
      ))}
      {[GPU.top - 4.7, GPU.bottom + 2].map((y) => (
        <mesh key={y} position={[-10, y, FACE + 0.3]}>
          <boxGeometry args={[11, 2.4, 0.6]} />
          <meshStandardMaterial color={COLORS.heatsink} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}

      {/* Chipset heatsink, lower right */}
      <mesh position={[-2.5, BOARD.bottom + 4, FACE + 0.6]}>
        <boxGeometry args={[6, 5, 1.2]} />
        <meshStandardMaterial color={COLORS.heatsink} metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Riser cable from the top PCIe slot forward to the vertically mounted GPU */}
      <mesh position={[-14, GPU.top - 1.2, (FACE + GPU.back) / 2]}>
        <boxGeometry args={[6, 0.15, GPU.back - FACE]} />
        <meshStandardMaterial color="#2b2f36" roughness={0.7} />
      </mesh>
    </group>
  )
}

/** The printed board: black solder mask, silver traces, white silkscreen labels. */
function makeBoardTexture() {
  const PX = 40 // pixels per cm
  const w = Math.round(W * PX)
  const h = Math.round(H * PX)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  /** Case-local cm → canvas px (canvas y runs down). */
  const px = (x: number) => (x - BOARD.left) * PX
  const py = (y: number) => (BOARD.top - y) * PX

  ctx.fillStyle = COLORS.pcb
  ctx.fillRect(0, 0, w, h)

  // Seeded traces: short runs with 45-degree bends, in faint silver.
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  ctx.lineCap = 'round'
  for (let i = 0; i < 260; i++) {
    const x = rand() * w
    const y = rand() * h
    const run = (1 + rand() * 4) * PX
    const bend = (0.3 + rand() * 0.8) * PX * (rand() < 0.5 ? 1 : -1)
    ctx.strokeStyle = rand() < 0.15 ? '#3a414b' : '#22262d'
    ctx.lineWidth = rand() < 0.2 ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    if (rand() < 0.5) {
      ctx.lineTo(x + run, y)
      ctx.lineTo(x + run + Math.abs(bend), y + bend)
    } else {
      ctx.lineTo(x, y + run)
      ctx.lineTo(x + bend, y + run + Math.abs(bend))
    }
    ctx.stroke()
  }
  // Mounting holes with silver rings.
  for (const [x, y] of [
    [BOARD.left + 0.6, BOARD.top - 0.6],
    [BOARD.right - 0.6, BOARD.top - 0.6],
    [BOARD.left + 0.6, BOARD.bottom + 0.6],
    [BOARD.right - 0.6, BOARD.bottom + 0.6],
    [PUMP.x, BOARD.top - 0.6],
    [BOARD.right - 0.6, PUMP.y],
  ]) {
    ctx.fillStyle = '#9aa1aa'
    ctx.beginPath()
    ctx.arc(px(x), py(y), 0.35 * PX, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#050607'
    ctx.beginPath()
    ctx.arc(px(x), py(y), 0.18 * PX, 0, Math.PI * 2)
    ctx.fill()
  }
  // Silkscreen.
  ctx.fillStyle = 'rgba(235,240,245,0.75)'
  ctx.font = `bold ${0.5 * PX}px Consolas, monospace`
  ctx.fillText('CPU_FAN', px(PUMP.x - 3), py(PUMP.y + 5.2))
  RAM.x.forEach((x, i) => {
    ctx.save()
    ctx.translate(px(x + 0.55), py(RAM.y - RAM.length / 2 - 1.6))
    ctx.fillText(`DIMM_${'AB'[i >> 1]}${(i % 2) + 1}`, -0.9 * PX, 0)
    ctx.restore()
  })
  ctx.fillText('PCIE_X16', px(-19.5), py(GPU.top - 0.4))
  ctx.font = `bold ${0.6 * PX}px Consolas, monospace`
  ctx.fillText(`${profile.name.toUpperCase()} · REV 2.0`, px(-8), py(BOARD.bottom + 1.2))
  // Board edge outline.
  ctx.strokeStyle = 'rgba(235,240,245,0.25)'
  ctx.lineWidth = 3
  ctx.strokeRect(0.25 * PX, 0.25 * PX, w - 0.5 * PX, h - 0.5 * PX)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
