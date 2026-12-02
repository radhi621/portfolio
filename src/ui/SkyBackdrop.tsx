import { SKY } from '../sky'

// A dark synthwave gradient behind the canvas. The real sky is the 3D dome
// (scene/SkyDome.tsx); this only shows if the 3D part can't load.

export function SkyBackdrop() {
  const d = SKY.dome
  return (
    <div
      className="absolute inset-0"
      aria-hidden
      style={{ background: `linear-gradient(to bottom, ${d.zenith} 0%, ${d.mid} 55%, ${d.glow} 75%, ${d.below} 100%)` }}
    />
  )
}
