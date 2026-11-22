import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type MeshStandardMaterial } from 'three'
import { BEIGE_DARK, CASE_FRONT_Z, DOORWAY, PORCH } from './houseLayout'

// The porch is a giant keyboard lying in front of the house, with a doorstep
// up to the floppy door. Every few seconds a wave of light ripples across the
// keys.

const SLAB_HEIGHT = 0.2
const KEY = { size: 0.34, pitch: 0.4, height: DOORWAY.bottom - SLAB_HEIGHT }
const COLS = 13
const ROWS = 4
/** Space bar: on the front row, from this column, this many keys wide. */
const SPACE = { from: 4, span: 5 }

const PORCH_Z = CASE_FRONT_Z + 0.75 + PORCH.depth / 2

const KEY_COLOR = new Color('#f1ead6')
const MOD_COLOR = new Color('#b5ab92')
const GLOW = new Color('#a7f3c0')
const WAVE_EVERY = 5
const WAVE_TIME = 1.6

interface Key {
  col: number
  row: number
  span: number
  base: Color
}

const KEYS: Key[] = []
for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    const front = row === ROWS - 1
    if (front && col > SPACE.from && col < SPACE.from + SPACE.span) continue
    const span = front && col === SPACE.from ? SPACE.span : 1
    const modifier = col === 0 || col === COLS - 1
    KEYS.push({ col, row, span, base: modifier ? MOD_COLOR : KEY_COLOR })
  }
}

export function KeyboardPorch() {
  const mats = useRef<(MeshStandardMaterial | null)[]>([])

  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime % WAVE_EVERY) / WAVE_TIME
    // Column the wave is passing over (off the keyboard between waves).
    const front = phase < 1 ? phase * (COLS + 4) - 2 : -99
    KEYS.forEach((k, i) => {
      const mat = mats.current[i]
      if (!mat) return
      const middle = k.col + (k.span - 1) / 2
      const glow = Math.max(0, 1 - Math.abs(middle - front) / 1.8)
      mat.color.copy(k.base).lerp(GLOW, glow * 0.85)
      mat.emissiveIntensity = glow * 0.5
    })
  })

  const left = PORCH.x - ((COLS - 1) * KEY.pitch) / 2
  const back = PORCH_Z - ((ROWS - 1) * KEY.pitch) / 2

  return (
    <group>
      {/* Doorstep from the door down onto the keyboard */}
      <mesh position={[DOORWAY.x, DOORWAY.bottom / 2, CASE_FRONT_Z + 0.4]} castShadow receiveShadow>
        <boxGeometry args={[1.3, DOORWAY.bottom, 0.8]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>

      {/* Keyboard body */}
      <mesh position={[PORCH.x, SLAB_HEIGHT / 2, PORCH_Z]} castShadow receiveShadow>
        <boxGeometry args={[PORCH.width, SLAB_HEIGHT, PORCH.depth]} />
        <meshStandardMaterial color="#d9cfb4" roughness={0.8} />
      </mesh>

      {KEYS.map((k, i) => {
        const width = k.span * KEY.pitch - (KEY.pitch - KEY.size)
        const x = left + k.col * KEY.pitch + ((k.span - 1) * KEY.pitch) / 2
        return (
          <mesh key={i} position={[x, SLAB_HEIGHT + KEY.height / 2, back + k.row * KEY.pitch]} castShadow receiveShadow>
            <boxGeometry args={[width, KEY.height, KEY.size]} />
            <meshStandardMaterial
              ref={(m) => {
                mats.current[i] = m
              }}
              color={k.base}
              emissive="#4ade80"
              emissiveIntensity={0}
            />
          </mesh>
        )
      })}
    </group>
  )
}
