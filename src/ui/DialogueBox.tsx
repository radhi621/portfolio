import { dialogue, type DialogueAction, type DialogueOption } from '../data/dialogue'
import { useStore } from '../store'
import { useTypewriter } from './useTypewriter'

/** Little icon in front of options that move the camera somewhere. */
const ACTION_ICONS: Record<string, string> = {
  laptop: '🖥️ ',
  bookshelf: '💾 ',
  projects: '📌 ',
  achievements: '🏆 ',
  hobbies: '🎸 ',
  quickview: '⚡ ',
  tour: '🧭 ',
  close: '',
}

function actionIconKey(action: DialogueAction) {
  if (action.type === 'focus') return action.spot
  if (action.type === 'card') return action.card
  return action.type
}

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

  const choose = (option: DialogueOption) => {
    if (option.next) return setNode(option.next)
    if (option.action?.type === 'laptop') return openLaptop(option.action.page)
    if (option.action?.type === 'focus') return focusOn(option.action.spot)
    if (option.action?.type === 'card') return setInfoCard(option.action.card)
    if (option.action?.type === 'quickview') return openQuickView()
    if (option.action?.type === 'tour') return startTour()
    if (option.action?.type === 'close') return goOverview()
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-8">
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900/85 p-5 shadow-2xl backdrop-blur-md sm:p-6">
        <div className="mb-2 font-mono text-sm font-semibold tracking-wider text-sky-300">BOLT</div>
        <p
          onClick={skip}
          className="min-h-[3.5rem] cursor-pointer font-mono text-base leading-relaxed text-slate-100 sm:text-lg"
        >
          {visible}
          {!done && <span className="ml-0.5 inline-block h-5 w-2 animate-pulse bg-sky-300 align-middle" />}
        </p>
        <div
          className={`mt-4 flex flex-wrap gap-2 transition-opacity duration-300 ${
            done ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {options.map((option) => (
            <button
              key={option.label}
              onClick={() => choose(option)}
              className="cursor-pointer rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-400/25 sm:text-base"
            >
              {option.action ? ACTION_ICONS[actionIconKey(option.action)] : ''}
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
