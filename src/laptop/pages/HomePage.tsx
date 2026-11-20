import { useStore, type LaptopPage } from '../../store'
import { profile } from '../../data/profile'

const CARDS: { id: LaptopPage; title: string; text: string; icon: string }[] = [
  { id: 'cv', title: 'Curriculum Vitae', text: 'Experience, education and skills', icon: '📄' },
  { id: 'github', title: 'GitHub', text: 'Profile and latest repositories', icon: '🐙' },
  { id: 'links', title: 'Links & Contact', text: 'LinkedIn, GitHub, email', icon: '🔗' },
]

export function HomePage() {
  const setPage = useStore((s) => s.setLaptopPage)
  return (
    <div className="mx-auto max-w-4xl px-10 py-14">
      <h1 className="text-5xl font-bold">Hi, I'm {profile.name} 👋</h1>
      <p className="mt-4 text-2xl text-slate-600">{profile.role}</p>
      <p className="mt-6 text-xl leading-relaxed text-slate-700">{profile.summary}</p>
      <div className="mt-12 grid grid-cols-3 gap-6">
        {CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => setPage(card.id)}
            className="cursor-pointer rounded-2xl border border-slate-200 p-6 text-left transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-4xl">{card.icon}</div>
            <div className="mt-4 text-2xl font-semibold">{card.title}</div>
            <div className="mt-1 text-lg text-slate-500">{card.text}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
