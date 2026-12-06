import { profile } from '../data/profile'

// HTML rendered on the amber achievements monitor (1040x760 px).

export function AchievementsContent({ interactive }: { interactive: boolean }) {
  return (
    <div className="crt relative h-full w-full bg-[#170d02] font-mono text-[#ffb84d]">
      <div className={`h-full w-full p-10 ${interactive ? 'overflow-y-auto' : 'overflow-hidden'}`}>
        <h1 className="text-center text-5xl font-bold tracking-widest">*** HIGH SCORES ***</h1>
        <div className="mt-3 text-center text-3xl text-[#d98f2b]">Achievements</div>

        <ul className="mt-8 space-y-7">
          {profile.achievements.map((a, i) => (
            <li key={a.title} className="flex items-baseline gap-6">
              <span className="text-4xl font-bold">{i + 1}.</span>
              <div className="flex-1">
                <div className="text-4xl font-bold text-[#ffd9a0]">{a.title}</div>
                <div className="mt-1 text-2xl text-[#d98f2b]">
                  {a.issuer}
                  {a.year && ` · ${a.year}`}
                </div>
              </div>
              {a.link && (
                <a href={a.link} target="_blank" rel="noreferrer" className="text-2xl font-bold underline">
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
