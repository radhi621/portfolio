import { profile } from '../data/profile'

// HTML rendered inside the certificate frame (1040x760 px).

export function AchievementsContent({ interactive }: { interactive: boolean }) {
  return (
    <div className="h-full w-full bg-[#fdf6e3] p-6 font-serif text-[#3b2f1e]">
      <div
        className={`flex h-full flex-col border-[6px] border-double border-[#b8913a] px-12 py-8 ${
          interactive ? 'overflow-y-auto' : 'overflow-hidden'
        }`}
      >
        <div className="text-center">
          <div className="text-2xl tracking-[0.4em] text-[#b8913a]">★ ★ ★</div>
          <h1 className="mt-1 text-6xl font-bold tracking-wide">Achievements</h1>
          <div className="mx-auto mt-4 h-px w-2/3 bg-[#b8913a]" />
        </div>

        <ul className="mt-8 space-y-6">
          {profile.achievements.map((a) => (
            <li key={a.title} className="flex items-baseline gap-5">
              <span className="text-4xl">🏆</span>
              <div className="flex-1">
                <div className="text-4xl font-semibold">{a.title}</div>
                <div className="mt-1 font-sans text-2xl text-[#7a6646]">
                  {a.issuer} · {a.year}
                </div>
              </div>
              {a.link && (
                <a
                  href={a.link}
                  target="_blank"
                  rel="noreferrer"
                  className="font-sans text-2xl font-semibold text-[#9a7425] underline"
                >
                  View ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
