import { profile } from '../data/profile'
import { useStore } from '../store'

// Small centred card that opens without moving the camera (e.g. the guitar →
// hobbies). Close with the ✕, Esc, or by clicking the backdrop.

export function InfoCard() {
  const card = useStore((s) => s.infoCard)
  const close = useStore((s) => s.setInfoCard)
  if (card !== 'hobbies') return null

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-4" onClick={() => close(null)}>
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Outside of code"
      >
        <button
          onClick={() => close(null)}
          className="absolute top-3 right-3 h-8 w-8 cursor-pointer rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          ✕
        </button>
        <h2 className="text-xl font-bold text-white">🎸 Outside of code</h2>
        <ul className="mt-4 space-y-4">
          {profile.hobbies.map((h) => (
            <li key={h.title} className="flex gap-3">
              <span className="text-2xl">{h.icon}</span>
              <div>
                <div className="font-semibold text-white">{h.title}</div>
                <p className="text-sm leading-relaxed text-slate-300">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
