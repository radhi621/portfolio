import { useEffect, useState, type ReactNode } from 'react'
import { profile } from '../data/profile'
import { useStore, type Focus } from '../store'
import { Icon } from './Icon'

// On portrait screens (phones), the screens inside the PC are far too small to
// read: their HTML is laid out 1000–1500 px wide. So when the camera goes to
// one of them, this sheet slides up with the same content laid out for a
// phone, while the screen itself stays visible above it. (During the tour,
// Bolt's narration takes its place.)

const SHEETS: Partial<Record<Focus, { kicker: string; title: string; body: () => ReactNode }>> = {
  projects: { kicker: 'On the GPU display', title: 'Projects', body: Projects },
  laptop: { kicker: 'On the system screen', title: 'CV & links', body: CvAndLinks },
  achievements: { kicker: 'On the sensor panel', title: 'Achievements', body: Achievements },
}

function usePortrait() {
  const [portrait, setPortrait] = useState(() => window.innerWidth < window.innerHeight)
  useEffect(() => {
    const onResize = () => setPortrait(window.innerWidth < window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return portrait
}

export function ReaderSheet() {
  const sheet = useStore((s) => (s.place === 'inside' && s.tourStep === null && !s.quickView ? SHEETS[s.focus] : undefined))
  const goOverview = useStore((s) => s.goOverview)
  const portrait = usePortrait()
  if (!sheet || !portrait) return null
  const Body = sheet.body

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-2">
      <div
        className="ui-panel pointer-events-auto flex max-h-[58vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl"
        role="dialog"
        aria-label={sheet.title}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/5 px-5 pt-4 pb-3">
          <div>
            <div className="ui-kicker">{sheet.kicker}</div>
            <h2 className="ui-strong mt-0.5 text-lg font-semibold">{sheet.title}</h2>
          </div>
          <button onClick={goOverview} className="ui-btn h-9 w-9 shrink-0 justify-center p-0" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {/* min-h-0 lets this shrink inside the sheet so it scrolls, instead of being cut off */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <Body />
        </div>
      </div>
    </div>
  )
}

function Projects() {
  return (
    <ul className="space-y-3">
      {profile.projects.map((p) => (
        <li key={p.title} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
          <h3 className="ui-strong font-semibold">{p.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-gray-300">{p.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <span key={t} className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs text-gray-300">
                {t}
              </span>
            ))}
          </div>
          {(p.repo || p.demo) && (
            <div className="mt-3 flex gap-2">
              {p.repo && <LinkButton href={p.repo}>Code</LinkButton>}
              {p.demo && (
                <LinkButton href={p.demo} primary>
                  Live demo
                </LinkButton>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function CvAndLinks() {
  return (
    <div className="space-y-5">
      <div>
        <div className="ui-strong text-base font-semibold">{profile.name}</div>
        <div className="ui-muted text-sm">
          {profile.role} · {profile.location}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-gray-300">{profile.summary}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <LinkButton href={profile.cvPdf} primary download>
          Download CV
        </LinkButton>
        <LinkButton href={profile.links.github}>GitHub</LinkButton>
        <LinkButton href={profile.links.linkedin}>LinkedIn</LinkButton>
        <LinkButton href={`mailto:${profile.links.email}`}>Email</LinkButton>
      </div>
      <div>
        <div className="ui-kicker mb-2">Experience</div>
        <ul className="space-y-3">
          {profile.experience.map((job) => (
            <li key={job.title + job.company}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="ui-strong text-sm font-semibold">
                  {job.title} <span className="ui-muted font-normal">· {job.company}</span>
                </span>
                <span className="ui-muted shrink-0 text-xs">{job.period}</span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-gray-300">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className="ui-kicker mb-2">Education</div>
        {profile.education.map((e) => (
          <div key={e.degree} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="ui-strong">
              {e.degree} <span className="ui-muted">· {e.school}</span>
            </span>
            <span className="ui-muted shrink-0 text-xs">{e.period}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Achievements() {
  return (
    <ol className="space-y-2">
      {profile.achievements.map((a, i) => (
        <li key={a.title} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-sm font-semibold text-[var(--accent)]">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="ui-strong text-sm font-semibold">{a.title}</div>
            <div className="ui-muted text-xs">
              {a.issuer} · {a.year}
            </div>
          </div>
          {a.link && <LinkButton href={a.link}>View</LinkButton>}
        </li>
      ))}
    </ol>
  )
}

function LinkButton({ href, primary, download, children }: { href: string; primary?: boolean; download?: boolean; children: ReactNode }) {
  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      download={download ? '' : undefined}
      className={`ui-btn h-9 px-3.5 text-sm ${primary ? 'ui-btn-primary' : ''}`}
    >
      {children}
    </a>
  )
}
