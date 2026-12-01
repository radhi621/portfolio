import { profile } from '../data/profile'

// HTML rendered onto the green projects monitor (1560x990 px). Up to 4 cards
// fit nicely; with more, the list scrolls while focused.

export function ProjectsContent({ interactive }: { interactive: boolean }) {
  return (
    <div className="crt relative h-full w-full bg-[#06140c] font-mono text-[#6dff9e]">
      <div className={`h-full w-full p-12 ${interactive ? 'overflow-y-auto' : 'overflow-hidden'}`}>
        <h1 className="mb-9 text-6xl font-bold">C:\PROJECTS&gt; dir</h1>

        <div className="grid grid-cols-2 gap-9">
          {profile.projects.map((project) => (
            <article key={project.title} className="border-2 border-[#2f9c5c] bg-[#0a2315] p-7">
              <h2 className="text-4xl font-bold text-[#b6ffd0]">{project.title}</h2>
              <p className="mt-3 text-2xl leading-snug">{project.description}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {project.tech.map((t) => (
                  <span key={t} className="bg-[#6dff9e] px-3 py-0.5 text-xl font-bold text-[#06140c]">
                    {t}
                  </span>
                ))}
              </div>
              {(project.repo || project.demo) && (
                <div className="mt-6 flex gap-5">
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noreferrer"
                      className="border-2 border-[#6dff9e] px-4 py-1.5 text-xl font-bold hover:bg-[#6dff9e] hover:text-[#06140c]"
                    >
                      [ Code ↗ ]
                    </a>
                  )}
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="border-2 border-[#6dff9e] px-4 py-1.5 text-xl font-bold hover:bg-[#6dff9e] hover:text-[#06140c]"
                    >
                      [ Live demo ↗ ]
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
