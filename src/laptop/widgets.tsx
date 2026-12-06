import { useEffect, useState, type ReactNode } from 'react'
import { profile } from '../data/profile'
import { ACTIVITY_DAYS, languageColor, useGitHub } from './github'

// The status dashboard's widgets. Everything is sized in em, so the same
// widgets work large on the 3D system screen and small in the phone sheet:
// the container sets the font size.

const ACCENT = '#4ade80'

export function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col rounded-[0.9em] border border-white/[0.07] bg-white/[0.035] p-[1em] ${className}`}>
      <h3 className="mb-[0.7em] text-[0.62em] font-semibold tracking-[0.14em] text-gray-400 uppercase">{title}</h3>
      {children}
    </section>
  )
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])
  return now
}

/** Open to work (a status light), the note, and the local time where you are. */
export function StatusCard() {
  const now = useClock()
  const { open, note, timeZone } = profile.availability
  const time = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit', timeZone }).format(now)
  const zone =
    new Intl.DateTimeFormat([], { timeZone, timeZoneName: 'short' }).formatToParts(now).find((p) => p.type === 'timeZoneName')
      ?.value ?? timeZone
  const place = timeZone.split('/').pop()?.replace(/_/g, ' ')
  return (
    <Card title="Status">
      <div className="flex items-center gap-[0.6em]">
        <span className="relative flex h-[0.75em] w-[0.75em]">
          {open && <span className="ui-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background: ACCENT }} />}
          <span className="relative inline-flex h-[0.75em] w-[0.75em] rounded-full" style={{ background: open ? ACCENT : '#f59e0b' }} />
        </span>
        <span className="text-[1.05em] font-semibold text-white">{open ? 'Open to work' : 'Not looking right now'}</span>
      </div>
      <p className="mt-[0.4em] text-[0.8em] leading-snug text-gray-300">{note}</p>
      <div className="mt-auto pt-[0.8em] text-[0.75em] text-gray-400">
        <span className="font-mono text-[1.35em] font-semibold text-white tabular-nums">{time}</span> {zone}
        {place && <span> · {place}</span>}
      </div>
    </Card>
  )
}

/** What you're building, learning and reading right now. */
export function NowCard() {
  const rows = [
    ['Building', profile.now.building],
    ['Learning', profile.now.learning],
    ['Reading', profile.now.reading],
  ].filter(([, text]) => text)
  return (
    <Card title="Now">
      <dl className="space-y-[0.6em]">
        {rows.map(([label, text]) => (
          <div key={label}>
            <dt className="text-[0.65em] font-semibold tracking-wider uppercase" style={{ color: ACCENT }}>
              {label}
            </dt>
            <dd className="text-[0.85em] leading-snug text-gray-200">{text}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

/** Live GitHub: activity heatmap for the last 13 weeks, totals and top languages. */
export function GitHubCard({ className }: { className?: string }) {
  const state = useGitHub()
  return (
    <Card title="GitHub · live" className={className}>
      {state.status === 'loading' && <p className="text-[0.85em] text-gray-400">Loading activity…</p>}
      {state.status === 'error' && (
        <p className="text-[0.85em] text-gray-400">
          {state.message}{' '}
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="underline" style={{ color: ACCENT }}>
            Open GitHub ↗
          </a>
        </p>
      )}
      {state.status === 'ready' && (
        <>
          {/* The stats sit beside the heatmap when there's room, below it when not (phones) */}
          <div className="flex flex-wrap items-start gap-[1.2em]">
            <Heatmap days={state.data.activity} />
            <div className="grid min-w-[15em] flex-1 grid-cols-3 gap-[0.5em]">
              <Stat value={state.data.user.public_repos} label="repos" />
              <Stat value={state.data.stars} label="stars" />
              <Stat value={state.data.user.followers} label="followers" />
            </div>
          </div>
          <Languages languages={state.data.languages} />
        </>
      )}
    </Card>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[0.6em] bg-white/[0.04] px-[0.6em] py-[0.5em]">
      <div className="text-[1.3em] font-semibold text-white tabular-nums">{value}</div>
      <div className="text-[0.65em] text-gray-400">{label}</div>
    </div>
  )
}

function Heatmap({ days }: { days: number[] }) {
  const weeks = Math.ceil(ACTIVITY_DAYS / 7)
  const total = days.reduce((a, b) => a + b, 0)
  const level = (n: number) => (n === 0 ? 0.07 : n < 3 ? 0.3 : n < 6 ? 0.55 : n < 10 ? 0.8 : 1)
  return (
    <div className="shrink-0">
      <div className="grid grid-flow-col grid-rows-7 gap-[0.18em]" style={{ gridTemplateColumns: `repeat(${weeks}, 0.62em)` }}>
        {days.map((n, i) => (
          <span
            key={i}
            className="h-[0.62em] w-[0.62em] rounded-[0.12em]"
            style={{ background: n === 0 ? 'rgb(255 255 255 / 0.07)' : ACCENT, opacity: n === 0 ? 1 : level(n) }}
            title={`${n} contribution${n === 1 ? '' : 's'}`}
          />
        ))}
      </div>
      <div className="mt-[0.4em] text-[0.62em] text-gray-400">{total} public contributions · 13 weeks</div>
    </div>
  )
}

function Languages({ languages }: { languages: { name: string; share: number }[] }) {
  if (languages.length === 0) return null
  return (
    <div className="mt-[0.9em]">
      <div className="flex h-[0.45em] overflow-hidden rounded-full">
        {languages.map((l, i) => (
          <span key={l.name} style={{ width: `${l.share * 100}%`, background: languageColor(l.name, i) }} />
        ))}
      </div>
      <div className="mt-[0.5em] flex flex-wrap gap-x-[1em] gap-y-[0.2em] text-[0.7em] text-gray-300">
        {languages.map((l, i) => (
          <span key={l.name} className="flex items-center gap-[0.35em]">
            <span className="h-[0.6em] w-[0.6em] rounded-full" style={{ background: languageColor(l.name, i) }} />
            {l.name} <span className="text-gray-500">{Math.round(l.share * 100)}%</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** The latest repositories you pushed to. */
export function ReposCard({ className }: { className?: string }) {
  const state = useGitHub()
  return (
    <Card title="Recently pushed" className={className}>
      {state.status !== 'ready' ? (
        <p className="text-[0.85em] text-gray-400">{state.status === 'loading' ? 'Loading…' : 'Unavailable right now.'}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-[0.6em]">
          {state.data.recent.map((repo, i) => (
            <li key={repo.id}>
              <a
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="block h-full rounded-[0.6em] bg-white/[0.04] p-[0.6em] transition-colors hover:bg-white/[0.08]"
              >
                <div className="truncate text-[0.85em] font-semibold text-white">{repo.name}</div>
                <p className="mt-[0.15em] line-clamp-2 text-[0.7em] leading-snug text-gray-400">{repo.description ?? 'No description'}</p>
                <div className="mt-[0.35em] flex items-center gap-[0.8em] text-[0.65em] text-gray-400">
                  {repo.language && (
                    <span className="flex items-center gap-[0.3em]">
                      <span className="h-[0.6em] w-[0.6em] rounded-full" style={{ background: languageColor(repo.language, i) }} />
                      {repo.language}
                    </span>
                  )}
                  <span>★ {repo.stargazers_count}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/** Write a message: opens the visitor's mail app with it filled in. No server involved. */
export function MessageCard({ className }: { className?: string }) {
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const href = `mailto:${profile.links.email}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${encodeURIComponent(message)}`
  return (
    <Card title="Message me" className={className}>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={`Hi ${profile.name.split(' ')[0]}, …`}
        rows={3}
        className="w-full flex-1 resize-none rounded-[0.6em] border border-white/10 bg-black/30 p-[0.6em] text-[0.8em] text-gray-100 placeholder:text-gray-500 focus:border-[#4ade80]/60 focus:outline-none"
      />
      <div className="mt-[0.6em] flex flex-wrap gap-[0.5em]">
        <a
          href={message.trim() ? href : undefined}
          aria-disabled={!message.trim()}
          className={`rounded-[0.55em] px-[0.9em] py-[0.45em] text-[0.75em] font-semibold ${
            message.trim() ? 'bg-[#4ade80] text-[#052e16] hover:bg-[#86efac]' : 'cursor-default bg-white/10 text-gray-500'
          }`}
        >
          Send via email
        </a>
        <button
          onClick={() => {
            void navigator.clipboard?.writeText(profile.links.email).then(() => setCopied(true))
          }}
          className="cursor-pointer rounded-[0.55em] border border-white/10 px-[0.9em] py-[0.45em] text-[0.75em] text-gray-200 hover:bg-white/10"
        >
          {copied ? 'Copied ✓' : 'Copy email'}
        </button>
      </div>
    </Card>
  )
}

/** Download the CV, plus the profile links, in one row. */
export function LinksRow() {
  const links = [
    ['GitHub', profile.links.github],
    ['LinkedIn', profile.links.linkedin],
  ]
  return (
    <div className="flex flex-wrap items-center gap-[0.5em]">
      <a
        href={profile.cvPdf}
        download=""
        className="rounded-[0.55em] bg-[#4ade80] px-[0.9em] py-[0.45em] text-[0.75em] font-semibold text-[#052e16] hover:bg-[#86efac]"
      >
        Download CV
      </a>
      {links.map(([label, href]) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="rounded-[0.55em] border border-white/10 px-[0.9em] py-[0.45em] text-[0.75em] text-gray-200 hover:bg-white/10"
        >
          {label} ↗
        </a>
      ))}
    </div>
  )
}
