import { profile } from '../data/profile'
import { useStore } from '../store'

// Small centred card that opens without moving the camera (e.g. the guitar →
// hobbies). Close with [x], Esc, or by clicking the backdrop.

export function InfoCard() {
  const card = useStore((s) => s.infoCard)
  const close = useStore((s) => s.setInfoCard)
  if (card !== 'hobbies') return null

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4" onClick={() => close(null)}>
      <div
        className="term-panel crt relative w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Outside of code"
      >
        <button
          onClick={() => close(null)}
          className="term-btn absolute top-3 right-3 px-2 py-0.5 text-sm"
          aria-label="Close"
        >
          [x]
        </button>
        <h2 className="term-bright term-glow text-xl font-bold">C:\HOBBIES&gt;</h2>
        <div className="term-dim mt-1 text-sm">Outside of code</div>
        <ul className="mt-5 space-y-4">
          {profile.hobbies.map((h) => (
            <li key={h.title} className="flex gap-3">
              <span className="text-2xl">{h.icon}</span>
              <div>
                <div className="term-bright font-bold">{h.title}</div>
                <p className="text-sm leading-relaxed">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
