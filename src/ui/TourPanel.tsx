import { useEffect, useRef } from 'react'
import { tourSteps } from '../data/tour'
import { useStore } from '../store'
import { SpeakerHeader } from './DialogueBox'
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
      <div
        className="ui-panel pointer-events-auto relative w-full max-w-2xl p-5 sm:p-6"
        role="dialog"
        aria-label={`Tour: ${step.title}`}
      >
        <SpeakerHeader label="Guided tour">
          <span className="ui-muted ml-auto text-xs tabular-nums">
            {index + 1} / {tourSteps.length}
          </span>
        </SpeakerHeader>
        {/* Progress: one segment per stop, filled up to this one */}
        <div className="mt-4 flex gap-1" aria-label={`Stop ${index + 1} of ${tourSteps.length}`}>
          {tourSteps.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`h-1.5 flex-1 cursor-pointer rounded-full transition-colors ${
                i === index ? 'bg-[var(--accent)]' : i < index ? 'bg-[var(--accent)]/40' : 'bg-white/10 hover:bg-white/20'
              }`}
              aria-label={`Go to stop ${i + 1}`}
            />
          ))}
        </div>

        <h2 className="ui-strong mt-4 text-lg font-semibold sm:text-xl">{step.title}</h2>
        <p className="sr-only" aria-live="polite">
          {step.title}. {step.text}
        </p>
        <p
          onClick={skip}
          aria-hidden
          className="mt-1 min-h-[3.5rem] cursor-pointer text-sm leading-relaxed text-gray-300 sm:text-[15px]"
        >
          {visible}
          <span className={`ui-caret ${done ? 'ui-caret-blink' : ''}`} />
        </p>

        <div className="mt-4 flex items-center gap-2 text-sm">
          <button onClick={endTour} className="ui-muted cursor-pointer rounded-lg px-2 py-2 hover:text-white">
            Skip tour
          </button>
          <div className="flex-1" />
          <button onClick={() => goTo(index - 1)} disabled={index === 0} className="ui-btn h-10 px-3.5">
            Back
          </button>
          <button ref={next} onClick={() => goTo(index + 1)} className="ui-btn ui-btn-primary h-10 px-4">
            {isLast ? 'Finish' : 'Next'}
            <span className="ui-kbd hidden border-black/10 bg-black/10 text-[var(--accent-ink)] sm:inline">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}
