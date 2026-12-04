import { Fragment, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CM, KEYBOARD, MAT, MOUSE } from './deskLayout'
import { Clickable } from '../Clickable'
import { rgbBacklit, rgbGlow } from '../pc/rgb'
import { useStore } from '../../store'

// Keyboard, mouse and desk mat at real size: a 75% mechanical keyboard
// (19.05 mm key pitch) with a rainbow backlight wave, a gaming mouse with RGB
// accents (click it for the Quick View) and a cloth mat under both.

const PITCH = 1.905 * CM
const CAP = 1.75 * CM

/** Key widths per row, in key units (1u = 19.05 mm). Every row adds up to 16u. */
const ROWS: number[][] = [
  Array(16).fill(1),
  [...Array(13).fill(1), 2, 1],
  [1.5, ...Array(12).fill(1), 1.5, 1],
  [1.75, ...Array(11).fill(1), 2.25, 1],
  [2.25, ...Array(10).fill(1), 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
]
const BUCKETS = 16
const WAVE = 0.5
/** Backlit materials per column bucket: letter keys and darker modifiers. */
const KEYCAPS = Array.from({ length: BUCKETS }, (_, i) => ({
  key: rgbBacklit('#23262c', (i / BUCKETS) * WAVE, 0.16),
  mod: rgbBacklit('#33373f', (i / BUCKETS) * WAVE, 0.16),
}))

export function Keyboard() {
  const keys = useMemo(() => {
    const list: { x: number; z: number; w: number; bucket: number; mod: boolean }[] = []
    ROWS.forEach((row, r) => {
      let u = 0
      row.forEach((w, i) => {
        const centre = u + w / 2
        list.push({
          x: (centre - 8) * PITCH,
          z: (r - 2.5) * PITCH + (r === 0 ? -0.25 * PITCH : 0),
          w,
          bucket: Math.min(BUCKETS - 1, Math.floor(centre)),
          mod: w !== 1 || i === row.length - 1 || r === 0,
        })
        u += w
      })
    })
    return list
  }, [])

  return (
    <group position={[KEYBOARD.x, 0, KEYBOARD.z]} rotation-x={0.06}>
      <RoundedBox args={[KEYBOARD.width, 2.2 * CM, KEYBOARD.depth]} radius={0.1} position={[0, 1.1 * CM, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1a1c21" roughness={0.35} metalness={0.6} />
      </RoundedBox>
      {keys.map((k, i) => (
        <mesh key={i} position={[k.x, 2.2 * CM + 0.5 * CM, k.z]} castShadow>
          <boxGeometry args={[k.w * PITCH - (PITCH - CAP), 1 * CM, CAP]} />
          <primitive object={KEYCAPS[k.bucket][k.mod ? 'mod' : 'key']} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

const MOUSE_STRIPE = rgbGlow(0.5)
const MOUSE_LOGO = rgbGlow(0.55)

/** Gaming mouse, 6.4 × 12.4 cm. Clicking it opens the Quick View. */
export function Mouse() {
  const openQuickView = useStore((s) => s.openQuickView)
  return (
    <Clickable label="Quick view — the 2D version" onSelect={openQuickView}>
      <group position={[MOUSE.x, 0, MOUSE.z]} rotation-y={-0.12}>
        <mesh position={[0, 1.9 * CM, 0]} scale={[3.2 * CM, 2 * CM, 6.2 * CM]} castShadow receiveShadow>
          <sphereGeometry args={[1, 40, 24]} />
          <meshStandardMaterial color="#17191d" roughness={0.35} metalness={0.25} />
        </mesh>
        {/* Lit groove between the buttons, scroll wheel, and a glowing logo on the palm */}
        <mesh position={[0, 3.75 * CM, -2.6 * CM]} rotation-x={-0.25} material={MOUSE_STRIPE}>
          <boxGeometry args={[0.12 * CM, 0.2 * CM, 3.6 * CM]} />
        </mesh>
        <mesh position={[0, 3.85 * CM, -2.4 * CM]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.55 * CM, 0.55 * CM, 0.6 * CM, 20]} />
          <meshStandardMaterial color="#2a2d33" roughness={0.6} />
        </mesh>
        <mesh position={[0, 3.6 * CM, 2.2 * CM]} rotation-x={-Math.PI / 2 + 0.25} material={MOUSE_LOGO}>
          <circleGeometry args={[0.6 * CM, 6]} />
        </mesh>
      </group>
    </Clickable>
  )
}

const MAT_EDGE = rgbGlow(0.25, { lightness: 0.45 })

/** Cloth desk mat with a thin lit edge. */
export function DeskMat() {
  return (
    <group position={[MAT.x, 0.15 * CM, MAT.z]}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[MAT.width, MAT.depth]} />
        <meshStandardMaterial color="#121418" roughness={0.95} />
      </mesh>
      {[
        [0, MAT.depth / 2, MAT.width, 0.4 * CM],
        [0, -MAT.depth / 2, MAT.width, 0.4 * CM],
        [MAT.width / 2, 0, 0.4 * CM, MAT.depth],
        [-MAT.width / 2, 0, 0.4 * CM, MAT.depth],
      ].map(([x, z, w, d], i) => (
        <Fragment key={i}>
          <mesh position={[x, 0.05 * CM, z]} rotation-x={-Math.PI / 2} material={MAT_EDGE}>
            <planeGeometry args={[w, d]} />
          </mesh>
        </Fragment>
      ))}
    </group>
  )
}
