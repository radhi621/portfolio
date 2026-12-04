import { useEffect, useRef, type ReactNode } from 'react'
import { dialogue, type DialogueOption } from '../data/dialogue'
import { useStore } from '../store'
import { useTypewriter } from './useTypewriter'

// Bolt's chat: his line types out, then the options appear as a numbered
// menu. Click an option or press its number.

/** Keys for the options, in order (the tenth is 0, like a keyboard's number row). */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

export function DialogueBox() {
  const nodeId = useStore((s) => s.dialogueNode)
  const node = nodeId ? dialogue[nodeId] : null
  if (!node) return null
  // `key` resets the typewriter when the node changes.
  return <DialogueContent key={nodeId} text={node.text} options={node.options} />
}

function DialogueContent({ text, options }: { text: string; options: DialogueOption[] }) {
  const setNode = useStore((s) => s.setDialogueNode)
  const openLaptop = useStore((s) => s.openLaptop)
  const goOverview = useStore((s) => s.goOverview)
  const focusOn = useStore((s) => s.focusOn)
  const setInfoCard = useStore((s) => s.setInfoCard)
  const openQuickView = useStore((s) => s.openQuickView)
  const startTour = useStore((s) => s.startTour)
  const { visible, done, skip } = useTypewriter(text)
  const firstOption = useRef<HTMLButtonElement>(null)

  const choose = (option: DialogueOption) => {
    if (option.next) return setNode(option.next)
    if (option.action?.type === 'laptop') return openLaptop(option.action.page)
    if (option.action?.type === 'focus') return focusOn(option.action.spot)
    if (option.action?.type === 'card') return setInfoCard(option.action.card)
    if (option.action?.type === 'quickview') return openQuickView()
    if (option.action?.type === 'tour') return startTour()
    if (option.action?.type === 'close') return goOverview()
  }

  // Keyboard users (focus already on a button) land on the first option.
  useEffect(() => {
    if (done && document.activeElement instanceof HTMLButtonElement) firstOption.current?.focus()
  }, [done])

  // Number keys pick an option once the line has finished typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const index = KEYS.indexOf(e.key)
      if (!done || index < 0 || index >= options.length) return
      e.preventDefault()
      choose(options[index])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-8">
      <div className="ui-panel pointer-events-auto relative w-full max-w-2xl p-5 sm:p-6">
        <SpeakerHeader label="Your guide" />
        <p className="sr-only" aria-live="polite">
          Bolt says: {text}
        </p>
        <p
          onClick={skip}
          aria-hidden
          className="ui-strong mt-3 min-h-[3.5rem] cursor-pointer text-[15px] leading-relaxed sm:text-base"
        >
          {visible}
          <span className={`ui-caret ${done ? 'ui-caret-blink' : ''}`} />
        </p>
        <div
          className={`mt-4 grid grid-cols-2 gap-2 transition-opacity duration-300 ${
            done ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {options.map((option, i) => (
            <button
              key={option.label}
              ref={i === 0 ? firstOption : undefined}
              onClick={() => choose(option)}
              className="ui-btn justify-start px-3 py-2 text-left text-xs sm:text-sm"
            >
              {KEYS[i] && <span className="ui-kbd shrink-0">{KEYS[i]}</span>}
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Bolt's little avatar, his name and a caption: the header of his dialogue and tour panels. */
export function SpeakerHeader({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-xl bg-[#e6dcc3] shadow-inner" aria-hidden>
        <span className="h-2 w-1.5 rounded-full bg-[#0f172a]" />
        <span className="h-2 w-1.5 rounded-full bg-[#0f172a]" />
      </div>
      <div className="leading-tight">
        <div className="ui-strong text-sm font-semibold">Bolt</div>
        <div className="ui-muted text-xs">{label}</div>
      </div>
      {children}
    </div>
  )
}
