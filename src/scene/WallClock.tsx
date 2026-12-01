import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { CLOCK_POSITION } from './layout'
import { BEIGE_DARK } from './retro'

// The machine's real-time clock: a red LED display with the visitor's local time.

const BODY = { width: 1.05, height: 0.44, depth: 0.1 }
const DISPLAY = { width: 0.9, height: 0.3 }
const PX = { width: 384, height: 128 }

export function WallClock() {
  const display = useMemo(() => createDisplay(), [])
  useEffect(() => () => display.texture.dispose(), [display])
  useFrame(() => display.update(new Date()))

  return (
    <group position={[CLOCK_POSITION.x, CLOCK_POSITION.y, CLOCK_POSITION.z + BODY.depth / 2]}>
      <RoundedBox args={[BODY.width, BODY.height, BODY.depth]} radius={0.03} castShadow>
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
      </RoundedBox>
      <mesh position={[0, 0, BODY.depth / 2 + 0.003]}>
        <planeGeometry args={[DISPLAY.width, DISPLAY.height]} />
        <meshBasicMaterial map={display.texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

function createDisplay() {
  const canvas = document.createElement('canvas')
  canvas.width = PX.width
  canvas.height = PX.height
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  let shown = ''

  /** Repaint when the second changes. */
  function update(now: Date) {
    const two = (n: number) => String(n).padStart(2, '0')
    const text = `${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`
    if (text === shown) return
    shown = text

    ctx.shadowBlur = 0
    ctx.fillStyle = '#160404'
    ctx.fillRect(0, 0, PX.width, PX.height)
    ctx.font = 'bold 74px "Courier New", Consolas, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#ff3b2f'
    ctx.shadowBlur = 16
    ctx.fillStyle = '#ff4a3d'
    ctx.fillText(text, PX.width / 2, PX.height / 2 + 4)
    texture.needsUpdate = true
  }

  update(new Date())
  return { texture, update }
}
