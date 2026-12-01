import { useEffect, useRef } from 'react'
import { dialogue, type DialogueOption } from '../data/dialogue'
import { useStore } from '../store'
import { useTypewriter } from './useTypewriter'

// Bolt's chat, as a green terminal: his line types out, then the options
// appear as a numbered menu. Click an option or press its number.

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
      <div className="term-panel crt pointer-events-auto relative w-full max-w-2xl p-5 sm:p-6">
        <div className="term-bright mb-2 text-sm font-bold tracking-wider">BOLT&gt;</div>
        <p className="sr-only" aria-live="polite">
          Bolt says: {text}
        </p>
        <p
          onClick={skip}
          aria-hidden
          className="term-glow min-h-[3.5rem] cursor-pointer text-base leading-relaxed sm:text-lg"
        >
          {visible}
          <span className={done ? 'terminal-cursor' : undefined}>█</span>
        </p>
        <div
          className={`mt-4 grid grid-cols-2 gap-1.5 transition-opacity duration-300 sm:gap-2 ${
            done ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {options.map((option, i) => (
            <button
              key={option.label}
              ref={i === 0 ? firstOption : undefined}
              onClick={() => choose(option)}
              className="term-btn flex items-baseline gap-1.5 px-2 py-1 text-left text-xs sm:gap-2 sm:px-3 sm:py-1.5 sm:text-base"
            >
              {KEYS[i] && <span className="term-dim">[{KEYS[i]}]</span>}
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
