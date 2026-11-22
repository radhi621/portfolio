import { SKY, useSkyPhase } from '../sky'
import { useStore } from '../store'

// The sky behind the floating room (the canvas is transparent). A vertical
// gradient for the time of day, a soft sun/moon glow, and a dark veil that
// fades in when the room lights are switched off.

export function SkyBackdrop() {
  const phase = useSkyPhase()
  // The room's light switch only darkens the sky while you're inside.
  const dark = useStore((s) => !s.lightsOn && s.place === 'inside')
  const sky = SKY[phase]

  return (
    <div className="absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: [
            `radial-gradient(circle at ${sky.glowAt}, ${sky.glow} 0%, transparent 45%)`,
            `linear-gradient(to bottom, ${sky.top} 0%, ${sky.middle} 60%, ${sky.bottom} 100%)`,
          ].join(', '),
        }}
      />
      <div
        className="absolute inset-0 bg-[#05060d] transition-opacity duration-700"
        style={{ opacity: dark ? 0.45 : 0 }}
      />
    </div>
  )
}
