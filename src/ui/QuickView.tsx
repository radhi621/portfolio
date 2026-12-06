import { useEffect, type ReactNode } from 'react'
import { profile } from '../data/profile'
import { categoryColor, skillCategories } from '../data/skillColors'
import { useStore } from '../store'

// Plain 2D version of the whole portfolio on one scrollable page — for busy
// recruiters, low-end devices, screen readers and anyone who wants to skim.
// Open it through the door, the HUD button, the robot, or with #quick in the URL.

const HASH = '#quick'

export function QuickView() {
  const open = useStore((s) => s.quickView)
  const openQuickView = useStore((s) => s.openQuickView)
  const close = useStore((s) => s.closeQuickView)
  const place = useStore((s) => s.place)

  // Deep link: portfolio.com/#quick opens straight into the Quick View.
  useEffect(() => {
    if (window.location.hash === HASH) openQuickView()
  }, [openQuickView])

  // Keep the URL in sync so the Quick View can be shared.
  useEffect(() => {
    const url = window.location.pathname + window.location.search + (open ? HASH : '')
    if (open !== (window.location.hash === HASH)) window.history.replaceState(null, '', url)
  }, [open])

  if (!open) return null

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto bg-slate-50 text-slate-900 select-text">
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <span className="font-semibold">{profile.name}</span>
          <button
            onClick={close}
            className="cursor-pointer rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            ← Back to the {place === 'outside' ? 'house' : '3D room'}
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-5 py-10">
        <header>
          <h1 className="text-4xl font-bold sm:text-5xl">{profile.name}</h1>
          <p className="mt-2 text-xl text-slate-600">
            {profile.role} · {profile.location}
          </p>
          <p className="mt-5 text-lg leading-relaxed text-slate-700">{profile.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LinkButton href={profile.cvPdf} primary>
              ⬇ Download CV
            </LinkButton>
            <LinkButton href={profile.links.github}>GitHub ↗</LinkButton>
            <LinkButton href={profile.links.linkedin}>LinkedIn ↗</LinkButton>
            <LinkButton href={`mailto:${profile.links.email}`}>✉ {profile.links.email}</LinkButton>
          </div>
        </header>

        <Section title="Experience">
          <div className="space-y-6">
            {profile.experience.map((job) => (
              <div key={job.title + job.company}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-lg font-semibold">
                    {job.title} — <span className="text-slate-600">{job.company}</span>
                  </h3>
                  <span className="text-sm text-slate-500">{job.period}</span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                  {job.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Projects">
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.projects.map((project) => (
              <article key={project.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold">{project.title}</h3>
                <p className="mt-1 text-slate-600">{project.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span key={t} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex gap-4 text-sm font-semibold">
                  {project.repo && (
                    <a href={project.repo} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                      Code ↗
                    </a>
                  )}
                  {project.demo && (
                    <a href={project.demo} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                      Live demo ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section title="Skills">
          <div className="space-y-3">
            {skillCategories.map((category) => (
              <div key={category} className="flex flex-wrap items-center gap-2">
                <span className="w-24 text-sm font-semibold text-slate-500">{category}</span>
                {profile.skills
                  .filter((s) => s.category === category)
                  .map((s) => (
                    <span
                      key={s.name}
                      className="rounded-full px-3 py-1 text-sm font-medium text-white"
                      style={{ background: categoryColor(category) }}
                    >
                      {s.name}
                    </span>
                  ))}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Education">
          {profile.education.map((ed) => (
            <div key={ed.degree} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="text-lg font-semibold">
                {ed.degree} — <span className="text-slate-600">{ed.school}</span>
              </h3>
              <span className="text-sm text-slate-500">{ed.period}</span>
            </div>
          ))}
        </Section>

        <Section title="Achievements">
          <ul className="space-y-2">
            {profile.achievements.map((a) => (
              <li key={a.title}>
                🏆 <span className="font-semibold">{a.title}</span>{' '}
                <span className="text-slate-500">
                  — {a.issuer}
                  {a.year && `, ${a.year}`}
                </span>
                {a.link && (
                  <a href={a.link} target="_blank" rel="noreferrer" className="ml-2 text-indigo-600 hover:underline">
                    View ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Outside of code">
          <ul className="space-y-2">
            {profile.hobbies.map((h) => (
              <li key={h.title}>
                {h.icon} <span className="font-semibold">{h.title}</span>
                <span className="text-slate-600"> — {h.text}</span>
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xs font-bold tracking-widest text-indigo-600 uppercase">{title}</h2>
      {children}
    </section>
  )
}

function LinkButton({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`rounded-xl px-4 py-2 font-semibold transition ${
        primary ? 'bg-slate-900 text-white hover:bg-slate-700' : 'border border-slate-300 hover:bg-white'
      }`}
    >
      {children}
    </a>
  )
}
