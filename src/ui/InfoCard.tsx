import { profile } from '../data/profile'
import { useStore } from '../store'
import { Icon } from './Icon'

// Small centred card that opens without moving the camera (e.g. the game controller →
// hobbies). Close with [x], Esc, or by clicking the backdrop.

export function InfoCard() {
  const card = useStore((s) => s.infoCard)
  const close = useStore((s) => s.setInfoCard)
  if (card !== 'hobbies') return null

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={() => close(null)}
    >
      <div
        className="ui-panel relative w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Outside of code"
      >
        <button
          onClick={() => close(null)}
          className="ui-btn absolute top-4 right-4 h-8 w-8 justify-center p-0"
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
        <div className="ui-kicker">Outside of code</div>
        <h2 className="ui-strong mt-1 text-xl font-semibold">Hobbies</h2>
        <ul className="mt-5 space-y-3">
          {profile.hobbies.map((h) => (
            <li key={h.title} className="flex gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xl">
                {h.icon}
              </span>
              <div>
                <div className="ui-strong text-sm font-semibold">{h.title}</div>
                <p className="ui-muted mt-0.5 text-sm leading-relaxed">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
