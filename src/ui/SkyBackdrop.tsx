import { COLORS } from '../scene/bedroom/bedroomLayout'

// A plain warm backdrop behind the canvas. The real surroundings are the 3D
// bedroom (scene/bedroom); this only shows if the 3D part can't load.

export function SkyBackdrop() {
  return <div className="absolute inset-0" aria-hidden style={{ background: COLORS.backdropOutside }} />
}
