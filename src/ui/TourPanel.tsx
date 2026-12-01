import { useEffect, useRef } from 'react'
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
  const next = useRef<HTMLButtonElement>(null)

  // Keyboard users (focus already on a button) land on Next at each stop.
  useEffect(() => {
    if (document.activeElement instanceof HTMLButtonElement) next.current?.focus()
  }, [])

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
      {/* A green terminal, like the screens in the room (no window buttons) */}
      <div
        className="term-panel crt pointer-events-auto relative w-full max-w-2xl p-5 sm:p-6"
        role="dialog"
        aria-label={`Tour: ${step.title}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="term-bright text-sm font-bold tracking-wider">BOLT'S TOUR</div>
          {/* Progress as blocks: filled for visited stops, bright for this one */}
          <div className="flex items-center gap-1" aria-label={`Stop ${index + 1} of ${tourSteps.length}`}>
            {tourSteps.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`h-3 w-3 cursor-pointer border border-[#2f9c5c] transition-colors ${
                  i === index ? 'bg-[#b6ffd0]' : i < index ? 'bg-[#2f9c5c]' : 'bg-transparent hover:bg-[#14543a]'
                }`}
                aria-label={`Go to stop ${i + 1}`}
              />
            ))}
            <span className="ml-2 text-xs text-[#2f9c5c]">
              {index + 1}/{tourSteps.length}
            </span>
          </div>
        </div>

        <h2 className="term-bright mt-3 text-lg font-bold sm:text-xl">C:\TOUR&gt; {step.title}</h2>
        <p className="sr-only" aria-live="polite">
          {step.title}. {step.text}
        </p>
        <p
          onClick={skip}
          aria-hidden
          className="term-glow mt-1 min-h-[3.5rem] cursor-pointer text-sm leading-relaxed sm:text-base"
        >
          {visible}
          <span className={done ? 'terminal-cursor' : undefined}>█</span>
        </p>

        <div className="mt-4 flex items-center gap-2 text-sm font-bold">
          <button onClick={endTour} className="cursor-pointer px-2 py-2 text-[#2f9c5c] hover:text-[#6dff9e]">
            [ Skip tour ]
          </button>
          <div className="flex-1" />
          <button onClick={() => goTo(index - 1)} disabled={index === 0} className="term-btn px-3 py-1.5">
            ← Back
          </button>
          <button ref={next} onClick={() => goTo(index + 1)} className="term-btn term-btn-primary px-4 py-1.5">
            {isLast ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}
