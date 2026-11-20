import { useEffect } from 'react'
import { tourSteps } from '../data/tour'
import { useStore } from '../store'
import { useTypewriter } from './useTypewriter'

// Narration panel for the guided tour. → / Enter: next (or finish typing),
// ← : back, Esc: leave the tour (handled in the HUD).

export function TourPanel() {
  const step = useStore((s) => s.tourStep)
  if (step === null) return null
  // `key` restarts the typewriter on every stop.
  return <TourStepPanel key={step} index={step} />
}

function TourStepPanel({ index }: { index: number }) {
  const goTo = useStore((s) => s.goToTourStep)
  const endTour = useStore((s) => s.endTour)
  const step = tourSteps[index]
  const isLast = index === tourSteps.length - 1
  const { visible, done, skip } = useTypewriter(step.text)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault()
        if (!done) skip()
        else goTo(index + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(index - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, skip, goTo, index])

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-8">
      <div
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900/85 p-5 shadow-2xl backdrop-blur-md sm:p-6"
        role="dialog"
        aria-label={`Tour: ${step.title}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="font-mono text-sm font-semibold tracking-wider text-sky-300">🧭 BOLT'S TOUR</div>
          <div className="flex items-center gap-1.5" aria-label={`Stop ${index + 1} of ${tourSteps.length}`}>
            {tourSteps.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  i === index ? 'w-6 bg-sky-300' : i < index ? 'w-2 bg-sky-300/60' : 'w-2 bg-white/20'
                }`}
                aria-label={`Go to stop ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <h2 className="mt-3 text-lg font-bold text-white sm:text-xl">{step.title}</h2>
        <p
          onClick={skip}
          className="mt-1 min-h-[3.5rem] cursor-pointer font-mono text-sm leading-relaxed text-slate-100 sm:text-base"
        >
          {visible}
          {!done && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-sky-300 align-middle" />}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={endTour}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            Skip tour
          </button>
          <div className="flex-1" />
          <button
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-default disabled:opacity-30"
          >
            ← Back
          </button>
          <button
            onClick={() => goTo(index + 1)}
            className="cursor-pointer rounded-xl bg-sky-400 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-300"
          >
            {isLast ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}
