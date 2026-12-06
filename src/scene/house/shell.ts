import { profile } from '../../data/profile'
import { skillCategories } from '../../data/skillColors'
import { useStore, type Focus } from '../../store'

// The shell behind the terminal on the desk monitor: a scrollback of coloured
// lines, the line being typed, command history and Tab completion. Its
// commands read the portfolio (profile.ts) and can act on the scene: print
// the CV on the desk printer, boot into the PC, switch the RGB...
// Some lines "type out" (the hello at start, the boot sequence); everything
// else prints at once. The monitor repaints whenever `version` changes.

export type Segment = [text: string, color: string]
export type Line = Segment[]

export const COLORS = {
  text: '#d1d5db',
  dim: '#6b7280',
  green: '#5dff8f',
  blue: '#7dd3fc',
  amber: '#fbbf24',
  red: '#f87171',
  violet: '#c4b5fd',
}
const C = COLORS

export const PROMPT: Line = [
  ['bolt@pc', C.green],
  [':', C.text],
  ['~', C.blue],
  ['$ ', C.text],
]
const prompt = (cmd: string): Line => [...PROMPT, [cmd, C.text]]
const text = (t: string, color = C.text): Line => [[t, color]]
const blank: Line = []

/** Typing speed for lines that type out, in characters per second. */
const TYPE_SPEED = { hello: 55, boot: 90 }
/** How much scrollback to keep. */
const MAX_LINES = 400

const first = profile.name.split(' ')[0]

const HELLO: Line[] = [
  prompt('./portfolio --hello'),
  text(`Hi, I'm ${profile.name}.`),
  text(`${profile.role} · ${profile.location}`, C.dim),
  blank,
  [['  [o_o]/  ', C.blue], ["I'm Bolt. I live inside this PC.", C.text]],
  text('          Boot from the USB stick on top of the case to come in.', C.dim),
  blank,
  [['Type ', C.dim], ['help', C.amber], [' to see what this terminal can do.', C.dim]],
  blank,
]

const BOOT: Line[] = [
  [['[ OK ] ', C.green], ['Found USB drive "BOOT" (sdb1)', C.text]],
  [['[ OK ] ', C.green], ['Mounting portfolio...', C.text]],
  [['[ OK ] ', C.green], ['Shrinking visitor to 5 cm...', C.text]],
  text('Entering the case →', C.amber),
]

const SECTION_LABELS: Partial<Record<Focus, string>> = {
  robot: 'Chatted with Bolt        (pump LCD)',
  memory: 'Skills                  (RAM)',
  projects: 'Projects                (GPU display)',
  laptop: 'Status & contact        (system screen)',
  achievements: 'Achievements            (sensor panel)',
  cat: 'Hobbies & the cat       (graphics card)',
  exit: 'Found the way out       (exhaust fan)',
}

const FILES = ['about.txt', 'skills.txt', 'projects.txt', 'experience.txt', 'session.log', 'cv.pdf']

// --- State ---------------------------------------------------------------------

interface Typing {
  lines: Line[]
  speed: number
  /** Characters typed so far (fractional). */
  chars: number
}

export const shell = {
  lines: [] as Line[],
  input: '',
  /** Lines still typing out; the prompt shows once they're done. */
  typing: null as Typing | null,
  history: [] as string[],
  /** Position while browsing history with the arrow keys (history.length = not browsing). */
  historyIndex: 0,
  /** How many rows the view is scrolled up from the newest line (0 = following the output). */
  scroll: 0,
  /** Bumped on every change, so the monitor knows to repaint. */
  version: 0,
  started: false,
  booting: false,
  lastTime: 0,
}

const listeners = new Set<() => void>()
function changed() {
  shell.version++
  for (const l of listeners) l()
}
export function subscribeShell(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function print(lines: Line[]) {
  shell.scroll = 0
  shell.lines.push(...lines)
  if (shell.lines.length > MAX_LINES) shell.lines.splice(0, shell.lines.length - MAX_LINES)
  changed()
}

function typeOut(lines: Line[], speed: number) {
  finishTyping()
  shell.typing = { lines, speed, chars: 0 }
  changed()
}

function finishTyping() {
  if (!shell.typing) return
  const { lines } = shell.typing
  shell.typing = null
  print(lines)
}

const length = (line: Line) => line.reduce((n, [t]) => n + t.length, 0)

/** Lines currently on screen: the scrollback, plus whatever has typed out so far. */
export function visibleLines(): Line[] {
  if (!shell.typing) return shell.lines
  let left = Math.floor(shell.typing.chars)
  const partial: Line[] = []
  for (const line of shell.typing.lines) {
    const len = length(line)
    if (left <= 0 && partial.length > 0) break
    if (left >= len) partial.push(line)
    else {
      // Cut the line after `left` characters.
      const cut: Line = []
      let n = left
      for (const [t, c] of line) {
        if (n <= 0) break
        cut.push([t.slice(0, n), c])
        n -= t.length
      }
      partial.push(cut)
    }
    left -= len
  }
  return [...shell.lines, ...partial]
}

/** Advance typing; start the hello on the first frame, the boot sequence when booting. */
export function tickShell(time: number, entering: boolean) {
  const delta = shell.lastTime ? time - shell.lastTime : 0
  shell.lastTime = time
  if (!shell.started) {
    shell.started = true
    typeOut(HELLO, TYPE_SPEED.hello)
  }
  if (entering && !shell.booting) {
    shell.booting = true
    print([prompt('boot --from usb')])
    typeOut(BOOT, TYPE_SPEED.boot)
  }
  if (!entering) shell.booting = false

  const t = shell.typing
  if (!t) return
  const before = Math.floor(t.chars)
  t.chars += delta * t.speed
  if (t.chars >= t.lines.reduce((n, l) => n + length(l), 0)) finishTyping()
  else if (Math.floor(t.chars) !== before) changed()
}

// --- Editing -------------------------------------------------------------------

export function setInput(value: string) {
  // Typing while a line is still typing out skips to the end of it.
  finishTyping()
  shell.input = value.replace(/\n/g, '')
  shell.scroll = 0
  changed()
}

/** Scroll the scrollback: positive goes back to older lines. The monitor clamps it. */
export function scrollShell(rows: number) {
  const next = Math.max(0, shell.scroll + rows)
  if (next === shell.scroll) return
  shell.scroll = next
  changed()
}

export function browseHistory(step: -1 | 1) {
  if (shell.history.length === 0) return
  shell.historyIndex = Math.min(shell.history.length, Math.max(0, shell.historyIndex + step))
  shell.input = shell.history[shell.historyIndex] ?? ''
  changed()
}

const COMMANDS = [
  'help',
  'about',
  'whoami',
  'skills',
  'projects',
  'open',
  'experience',
  'education',
  'achievements',
  'hobbies',
  'contact',
  'github',
  'linkedin',
  'email',
  'cv',
  'session',
  'neofetch',
  'fact',
  'ls',
  'cat',
  'boot',
  'quick',
  'rgb',
  'sound',
  'echo',
  'date',
  'history',
  'clear',
  'exit',
]

/** Tab: complete a command name, or a file name after `cat`. */
export function complete() {
  finishTyping()
  const [cmd, ...rest] = shell.input.split(' ')
  const options = rest.length === 0 ? COMMANDS.filter((c) => c.startsWith(cmd)) : cmd === 'cat' ? FILES.filter((f) => f.startsWith(rest.join(' '))) : []
  if (options.length === 1) {
    shell.input = rest.length === 0 ? `${options[0]} ` : `cat ${options[0]}`
    changed()
  } else if (options.length > 1) {
    print([prompt(shell.input), text(options.join('   '), C.dim)])
  }
}

export function submit() {
  finishTyping()
  const input = shell.input.trim()
  shell.input = ''
  print([prompt(input)])
  if (input) {
    if (shell.history[shell.history.length - 1] !== input) shell.history.push(input)
    run(input)
  }
  shell.historyIndex = shell.history.length
  changed()
}

// --- Commands ------------------------------------------------------------------

function openLink(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function run(input: string) {
  const [name, ...args] = input.split(/\s+/)
  const arg = args.join(' ')
  const store = useStore.getState()
  const out: Line[] = []
  const say = (t: string, color?: string) => out.push(text(t, color))

  switch (name.toLowerCase()) {
    case 'help':
      out.push(
        text('Commands:', C.amber),
        ...[
          ['about', 'who I am'],
          ['skills', 'what I work with'],
          ['projects', 'things I built (open <n> to visit one)'],
          ['experience', 'where I worked'],
          ['education', 'where I studied'],
          ['achievements', 'milestones'],
          ['hobbies', 'off the clock'],
          ['contact', 'ways to reach me (github, linkedin, email)'],
          ['cv', 'print my CV on the printer and download the PDF'],
          ['session', 'what you explored inside the PC'],
          ['neofetch', 'system info'],
          ['boot', 'boot from the USB stick and go inside'],
          ['quick', 'everything on one plain page'],
          ['rgb', 'switch the RGB: rainbow / stealth white'],
          ['ls, cat <file>', 'browse the files'],
          ['clear, history, date, echo, fact, sound, exit', ''],
        ].map(([cmd, what]): Line => [
          [`  ${cmd.padEnd(16)}`, C.green],
          [what, C.text],
        ]),
        text('↑/↓ history · Tab completes · Esc leaves the screen', C.dim),
      )
      break
    case 'about':
    case 'whoami':
      out.push(about())
      say(`${profile.role} · ${profile.location}`, C.dim)
      say(profile.summary)
      break
    case 'skills':
      out.push(...skills())
      break
    case 'projects':
      out.push(...projects())
      break
    case 'open': {
      const n = Number(arg)
      const project = profile.projects[n - 1]
      const url = project?.demo || project?.repo
      if (!project) say(`open: give a project number, 1 to ${profile.projects.length}`, C.red)
      else if (!url) say(`${project.title} has no public link yet.`, C.dim)
      else {
        openLink(url)
        say(`Opening ${url} in a new tab...`, C.dim)
      }
      break
    }
    case 'experience':
    case 'exp':
      out.push(...experience())
      break
    case 'education':
      for (const e of profile.education) out.push([[e.degree, C.text], [`  ${e.school} · ${e.period}`, C.dim]])
      break
    case 'achievements':
      profile.achievements.forEach((a, i) =>
        out.push([
          [`  ${i + 1}. `, C.amber],
          [a.title, C.text],
          [`  ${a.issuer}${a.year ? ` · ${a.year}` : ''}`, C.dim],
        ]),
      )
      break
    case 'hobbies':
      for (const h of profile.hobbies) out.push([[`  ${h.title.padEnd(14)}`, C.green], [h.text, C.text]])
      break
    case 'contact':
    case 'links':
      out.push(
        [['  github    ', C.green], [profile.links.github, C.blue]],
        [['  linkedin  ', C.green], [profile.links.linkedin, C.blue]],
        [['  email     ', C.green], [profile.links.email, C.blue]],
        text('Type github, linkedin or email to open one.', C.dim),
      )
      break
    case 'github':
      openLink(profile.links.github)
      say(`Opening ${profile.links.github}...`, C.dim)
      break
    case 'linkedin':
      openLink(profile.links.linkedin)
      say(`Opening ${profile.links.linkedin}...`, C.dim)
      break
    case 'email':
    case 'mail':
      window.location.href = `mailto:${profile.links.email}`
      say(`Opening your mail app to write to ${profile.links.email}...`, C.dim)
      break
    case 'cv':
      if (store.printing) say('The printer is already busy with it.', C.dim)
      else {
        store.printCv()
        say('Sending CV.pdf to the printer on the desk... the download starts when it\'s done.', C.green)
      }
      break
    case 'session':
      out.push(...sessionLog(store.visited))
      break
    case 'neofetch':
      out.push(...neofetch(store.visited))
      break
    case 'fact':
      say(profile.funFacts[Math.floor(Math.random() * profile.funFacts.length)])
      break
    case 'ls':
      out.push(FILES.map((f): Segment => [`${f}   `, f.endsWith('.pdf') ? C.red : f.endsWith('.log') ? C.dim : C.text]))
      break
    case 'cat':
      out.push(...cat(arg, store.visited))
      break
    case 'boot':
    case './boot.sh':
      say('Booting from the USB stick...', C.amber)
      setTimeout(() => useStore.getState().enterHouse(), 400)
      break
    case 'quick':
      store.openQuickView()
      break
    case 'rgb':
      store.toggleRgb()
      say(`RGB: ${useStore.getState().rgbOn ? 'rainbow' : 'stealth white'}`, C.violet)
      break
    case 'sound':
      store.toggleSound()
      say(`Sound ${useStore.getState().soundOn ? 'on' : 'off'}.`, C.dim)
      break
    case 'echo':
      say(arg)
      break
    case 'date':
      say(new Date().toString())
      break
    case 'history':
      shell.history.forEach((h, i) => out.push([[`  ${String(i + 1).padStart(3)}  `, C.dim], [h, C.text]]))
      break
    case 'clear':
    case 'cls':
      shell.lines = []
      break
    case 'exit':
    case 'logout':
      store.goOverview()
      break
    case 'sudo':
      say('bolt is not in the sudoers file. This incident will be reported. 🙂', C.red)
      break
    case 'rm':
      say(arg.includes('-rf') ? 'Nice try. This PC is very attached to its files.' : 'rm: permission denied', C.red)
      break
    case 'hello':
    case 'hi':
      say(`Hi! 👋 I'm Bolt. Try help, or boot to come inside.`)
      break
    default:
      say(`command not found: ${name}. Type help to see what's here.`, C.red)
  }
  if (out.length) print(out)
}

function about(): Line {
  return [
    [profile.name, C.green],
    [` — ${first}'s portfolio, running on this PC.`, C.text],
  ]
}

function skills(): Line[] {
  const lines: Line[] = []
  for (const category of skillCategories) {
    lines.push(text(category, C.amber))
    for (const s of profile.skills.filter((k) => k.category === category)) {
      lines.push([
        [`  ${s.name.padEnd(14)}`, C.text],
        ['█'.repeat(s.level), C.green],
        ['░'.repeat(5 - s.level), C.dim],
        [`  ${s.note}`, C.dim],
      ])
    }
  }
  return lines
}

function projects(): Line[] {
  const lines: Line[] = []
  profile.projects.forEach((p, i) => {
    lines.push([[`  ${i + 1}. `, C.amber], [p.title, C.green], [`  [${p.tech.join(', ')}]`, C.dim]])
    lines.push(text(`     ${p.description}`))
    const link = p.demo || p.repo
    if (link) lines.push(text(`     ${link}`, C.blue))
  })
  lines.push(text('Type open <number> to visit one.', C.dim))
  return lines
}

function experience(): Line[] {
  const lines: Line[] = []
  for (const job of profile.experience) {
    lines.push([[job.title, C.green], [` — ${job.company}`, C.text], [`  ${job.period}`, C.dim]])
    for (const point of job.points) lines.push(text(`  • ${point}`))
  }
  return lines
}

function sessionLog(visited: Focus[]): Line[] {
  const seen = visited.filter((f) => SECTION_LABELS[f])
  if (seen.length === 0) return [text('  (empty: nothing explored inside yet. Try boot!)', C.dim)]
  return seen.map((f): Line => [['  ✓ ', C.green], [SECTION_LABELS[f]!, C.text]])
}

function neofetch(visited: Focus[]): Line[] {
  const explored = visited.filter((f) => SECTION_LABELS[f]).length
  const art = ['  .-----.  ', '  | o o |  ', '  |  -  |  ', "  '-----'  ", '   /| |\\   ', '           ']
  const info: Line[] = [
    [['bolt', C.green], ['@', C.text], ['pc', C.green]],
    text('-------'),
    [['OS      ', C.blue], ['PortfolioOS (React Three Fiber)', C.text]],
    [['Host    ', C.blue], [`${profile.name}'s PC · BOLT·X board`, C.text]],
    [['CPU     ', C.blue], [`${(3.6 + explored * 0.2).toFixed(1)} GHz, ${36 + explored * 6}°C`, C.text]],
    [['Memory  ', C.blue], [`${profile.skills.length} skills in ${skillCategories.length} sticks`, C.text]],
    [['Uptime  ', C.blue], [`${Math.floor(performance.now() / 1000)} s`, C.text]],
    [['Visited ', C.blue], [`${explored}/7 sections`, C.text]],
  ]
  return info.map((line, i): Line => [[art[i] ?? ' '.repeat(11), C.blue], ...line])
}

function cat(file: string, visited: Focus[]): Line[] {
  switch (file) {
    case 'about.txt':
      return [about(), text(profile.summary)]
    case 'skills.txt':
      return skills()
    case 'projects.txt':
      return projects()
    case 'experience.txt':
      return experience()
    case 'session.log':
      return sessionLog(visited)
    case 'cv.pdf':
      return [text('cat: cv.pdf is a binary file. Type cv to print and download it.', C.dim)]
    case '':
      return [text('cat: which file? Try ls.', C.red)]
    default:
      return [text(`cat: ${file}: no such file`, C.red)]
  }
}
