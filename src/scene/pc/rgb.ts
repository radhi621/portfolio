import { useFrame } from '@react-three/fiber'
import { Color, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { REDUCED_MOTION } from '../../device'
import { useStore } from '../../store'

// RGB lighting for the PC: fan rings, light strips, RAM, keyboard and mouse.
// Every lit part gets a shared material from here with a hue offset, and one
// <RgbDriver /> slowly cycles them all through the rainbow, like real RGB
// software. The RGB controller inside the case switches to "stealth": every
// light turns a calm white. Visitors who asked for less motion get a steady
// green instead of the cycle.

/** Full trips round the colour wheel per second. */
const CYCLE_SPEED = 0.04
/** The steady hue for reduced motion: the site's terminal green. */
const STILL_HUE = 0.39
const STEALTH = new Color('#dfe8ff')
/** How quickly the lights fade between rainbow and stealth. */
const BLEND_SPEED = 4

interface Entry {
  material: MeshBasicMaterial | MeshStandardMaterial
  offset: number
  lightness: number
}

const entries: Entry[] = []
let base = STILL_HUE
/** 1 = full rainbow, 0 = stealth white. */
let mix = 1
const scratch = new Color()

/** An unlit glowing material (strips, fan rings), cycling with the others. */
export function rgbGlow(offset = 0, { lightness = 0.58, opacity = 1 } = {}) {
  const material = new MeshBasicMaterial({ toneMapped: false, transparent: opacity < 1, opacity })
  entries.push({ material, offset, lightness })
  return material
}

/** A lit surface with an RGB backlight (keycaps): its colour stays, its glow cycles. */
export function rgbBacklit(color: string, offset = 0, intensity = 0.55) {
  const material = new MeshStandardMaterial({ color, roughness: 0.55, emissiveIntensity: intensity })
  // Drives its own emissive, so Clickable's hover highlight leaves it alone.
  material.userData.keepEmissive = true
  entries.push({ material, offset, lightness: 0.5 })
  return material
}

/** The current RGB colour at a hue offset (for lights that should match the parts). */
export function rgbColor(offset: number, out: Color, lightness = 0.55) {
  const hue = (((base + (REDUCED_MOTION ? 0 : offset)) % 1) + 1) % 1
  return out.setHSL(hue, 0.95, lightness).lerp(STEALTH, 1 - mix)
}

function paint(time: number, delta: number) {
  base = REDUCED_MOTION ? STILL_HUE : time * CYCLE_SPEED
  const target = useStore.getState().rgbOn ? 1 : 0
  mix += (target - mix) * Math.min(1, delta * BLEND_SPEED)
  for (const { material, offset, lightness } of entries) {
    rgbColor(offset, scratch, lightness)
    if (material instanceof MeshStandardMaterial) material.emissive.copy(scratch)
    else material.color.copy(scratch)
  }
}
paint(0, 1)

/** Mount once in each scene that shows RGB parts. */
export function RgbDriver() {
  useFrame(({ clock }, delta) => paint(clock.elapsedTime, delta))
  return null
}
