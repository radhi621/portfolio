import { profile } from '../data/profile'

// HTML rendered onto the cork board (1560x990 px). Up to 4 cards fit nicely;
// with more, the board scrolls while focused.

const TILTS = ['-rotate-[1.5deg]', 'rotate-[1deg]', 'rotate-[0.8deg]', '-rotate-[1.2deg]']
const PINS = ['bg-red-500', 'bg-sky-500', 'bg-amber-400', 'bg-emerald-500']

export function ProjectsContent({ interactive }: { interactive: boolean }) {
  return (
    <div
      className={`h-full w-full bg-[#c8a273] p-12 font-sans text-slate-900 ${interactive ? 'overflow-y-auto' : 'overflow-hidden'}`}
      style={{
        // Subtle cork texture from layered gradients (no image needed).
        backgroundImage:
          'radial-gradient(#b48a5c 1.5px, transparent 1.5px), radial-gradient(#d8b98c 1px, transparent 1px)',
        backgroundSize: '18px 18px, 11px 11px',
        backgroundPosition: '0 0, 6px 9px',
      }}
    >
      <div className="mx-auto mb-10 w-fit -rotate-1 bg-white px-10 py-4 shadow-lg">
        <h1 className="text-6xl font-black tracking-[0.2em]">PROJECTS</h1>
      </div>

      <div className="grid grid-cols-2 gap-x-12 gap-y-10">
        {profile.projects.map((project, i) => (
          <article
            key={project.title}
            className={`relative rounded-sm bg-[#fffdf5] p-8 shadow-xl ${TILTS[i % TILTS.length]}`}
          >
            <span
              className={`absolute -top-3 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full shadow-md ${PINS[i % PINS.length]}`}
            />
            <h2 className="text-4xl font-bold">{project.title}</h2>
            <p className="mt-3 text-2xl leading-snug text-slate-600">{project.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span key={t} className="rounded-full bg-slate-900 px-4 py-1 text-xl font-medium text-white">
                  {t}
                </span>
              ))}
            </div>
            {(project.repo || project.demo) && (
              <div className="mt-6 flex gap-4">
                {project.repo && (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border-2 border-slate-900 px-5 py-2 text-xl font-semibold hover:bg-slate-900 hover:text-white"
                  >
                    Code ↗
                  </a>
                )}
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-indigo-600 px-5 py-2 text-xl font-semibold text-white hover:bg-indigo-500"
                  >
                    Live demo ↗
                  </a>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
