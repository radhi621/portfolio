import type { ReactNode } from 'react'
import { profile } from '../../data/profile'

// The CV is rendered as HTML (readable, selectable, crisp at any zoom),
// with a button to download the PDF version from /public/cv.pdf.

export function CVPage() {
  return (
    <div className="mx-auto max-w-4xl px-10 py-12 text-lg">
      <header className="flex items-start justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-5xl font-bold">{profile.name}</h1>
          <p className="mt-2 text-2xl text-slate-600">
            {profile.role} · {profile.location}
          </p>
        </div>
        <a
          href={profile.cvPdf}
          download
          target="_blank"
          rel="noreferrer"
          className="rounded-xl bg-slate-900 px-6 py-3 text-lg font-semibold text-white hover:bg-slate-700"
        >
          ⬇ Download PDF
        </a>
      </header>

      <Section title="Summary">
        <p className="leading-relaxed text-slate-700">{profile.summary}</p>
      </Section>

      <Section title="Experience">
        <div className="space-y-6">
          {profile.experience.map((job) => (
            <div key={job.title + job.company}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-semibold">
                  {job.title} — <span className="text-slate-600">{job.company}</span>
                </h3>
                <span className="text-slate-500">{job.period}</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Education">
        {profile.education.map((ed) => (
          <div key={ed.degree} className="flex items-baseline justify-between">
            <h3 className="text-xl font-semibold">
              {ed.degree} — <span className="text-slate-600">{ed.school}</span>
            </h3>
            <span className="text-slate-500">{ed.period}</span>
          </div>
        ))}
      </Section>

      <Section title="Skills">
        <div className="flex flex-wrap gap-3">
          {profile.skills.map((s) => (
            <span key={s.name} className="rounded-full bg-indigo-50 px-4 py-1.5 font-medium text-indigo-700">
              {s.name}
            </span>
          ))}
        </div>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 text-sm font-bold tracking-widest text-indigo-600 uppercase">{title}</h2>
      {children}
    </section>
  )
}
