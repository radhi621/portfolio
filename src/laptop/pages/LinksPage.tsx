import { profile } from '../../data/profile'

// LinkedIn also blocks iframes, so links open in a new tab.

const LINKS = [
  {
    name: 'GitHub',
    href: profile.links.github,
    detail: profile.links.github.replace('https://', ''),
    color: 'bg-slate-900',
    icon: '🐙',
  },
  {
    name: 'LinkedIn',
    href: profile.links.linkedin,
    detail: profile.links.linkedin.replace('https://www.', ''),
    color: 'bg-[#0a66c2]',
    icon: '💼',
  },
  {
    name: 'Email',
    href: `mailto:${profile.links.email}`,
    detail: profile.links.email,
    color: 'bg-rose-500',
    icon: '✉️',
  },
]

export function LinksPage() {
  return (
    <div className="mx-auto max-w-3xl px-10 py-14">
      <h1 className="text-5xl font-bold">Let's connect</h1>
      <p className="mt-3 text-2xl text-slate-600">Links open in a new tab.</p>
      <div className="mt-10 space-y-5">
        {LINKS.map((link) => (
          <a
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-6 rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <span className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${link.color}`}>
              {link.icon}
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-semibold">{link.name}</span>
              <span className="block text-lg text-slate-500">{link.detail}</span>
            </span>
            <span className="text-2xl text-slate-400">↗</span>
          </a>
        ))}
      </div>
    </div>
  )
}
