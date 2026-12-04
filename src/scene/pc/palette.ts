import { MeshStandardMaterial } from 'three'

// Materials shared by the PC's parts. Shared instances keep draw state small;
// any part that glows on hover gets its own material instead (see Clickable).

export const COLORS = {
  steel: '#17191d',
  trim: '#24272d',
  deep: '#0b0c0f',
  pcb: '#111317',
  heatsink: '#3b414b',
  heatsinkLight: '#59606b',
  plastic: '#1c1f24',
  gold: '#d9b24a',
  cable: '#15171b',
  white: '#e9ecf0',
}

/** Text drawn on lit surfaces keeps its colour when the part is hovered. */
export function labelMaterial(color: string) {
  const material = new MeshStandardMaterial({ color, roughness: 0.6 })
  material.userData.keepEmissive = true
  return material
}
