import { BEIGE_DARK, CASE_FRONT_Z, DOORWAY, PORCH } from './houseLayout'

// The porch is a giant keyboard lying in front of the house, with a doorstep
// up to the floppy door. The keys stay still, so the pulsing floppy is what
// catches the eye.

const SLAB_HEIGHT = 0.2
const KEY = { size: 0.34, pitch: 0.4, height: DOORWAY.bottom - SLAB_HEIGHT }
const COLS = 13
const ROWS = 4
/** Space bar: on the front row, from this column, this many keys wide. */
const SPACE = { from: 4, span: 5 }

const PORCH_Z = CASE_FRONT_Z + 0.75 + PORCH.depth / 2

const KEY_COLOR = '#f1ead6'
const MOD_COLOR = '#b5ab92'

interface Key {
  col: number
  row: number
  span: number
  base: string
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
            <meshStandardMaterial color={k.base} roughness={0.8} />
          </mesh>
        )
      })}
    </group>
  )
}
