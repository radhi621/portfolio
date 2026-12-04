// Sound effects, synthesised with the Web Audio API (no sound files). They aim
// for soft and warm rather than PC-speaker harsh: sine "mallet" notes, muffled
// thuds and airy swishes, all through a gentle low-pass and a short room echo.
// The AudioContext is only created once the visitor turns sound on, which is
// always a click, so browsers allow it to play.

export type SoundName =
  | 'beep'
  | 'click'
  | 'switch'
  | 'usb'
  | 'exhaust'
  | 'printer'
  | 'ram'
  | 'mrrp'
  | 'talk'

let ctx: AudioContext | null = null
/** Dry bus: everything ends up here, then a soft low-pass and a limiter. */
let out: GainNode | null = null
/** Send to the room echo. */
let room: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null

const MASTER_VOLUME = 0.5
const ECHO_LEVEL = 0.22

/** Create (or wake up) the audio engine. Call from a click handler. */
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext()

    // Rounds off any remaining edge, then keeps peaks from ever getting loud.
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 5000
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -18
    limiter.ratio.value = 6
    const master = ctx.createGain()
    master.gain.value = MASTER_VOLUME
    tone.connect(limiter).connect(master).connect(ctx.destination)

    out = ctx.createGain()
    out.connect(tone)

    // A small, soft room: a convolver fed a short burst of fading noise.
    const echo = ctx.createConvolver()
    echo.buffer = impulse(ctx, 1.4)
    room = ctx.createGain()
    room.gain.value = ECHO_LEVEL
    room.connect(echo).connect(tone)

    // One second of white noise, reused for every swish and thud.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

/** Play a sound now. Does nothing until unlockAudio() has run. */
export function playSound(name: SoundName, options: { length?: number } = {}) {
  if (!ctx || !out) return
  const t = ctx.currentTime + 0.01
  SOUNDS[name](t, options.length ?? 1)
}

/** Stereo reverb tail: noise fading out over `seconds`, darker towards the end. */
function impulse(c: AudioContext, seconds: number) {
  const length = Math.floor(c.sampleRate * seconds)
  const buffer = c.createBuffer(2, length, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    let smooth = 0
    for (let i = 0; i < length; i++) {
      const fade = (1 - i / length) ** 3
      // One-pole low-pass that closes as the tail fades, for a warm decay.
      smooth += (Math.random() * 2 - 1 - smooth) * (0.6 - 0.5 * (i / length))
      data[i] = smooth * fade
    }
  }
  return buffer
}

// --- Building blocks -----------------------------------------------------------

/** Routes a voice to the dry bus and, by `echo` (0..1), into the room. */
function send(node: AudioNode, echo = 1) {
  node.connect(out!)
  if (echo > 0) {
    const amount = ctx!.createGain()
    amount.gain.value = echo
    node.connect(amount).connect(room!)
  }
}

interface ToneOptions {
  type?: OscillatorType
  volume?: number
  /** Slide to this frequency by the end. */
  to?: number
  /** Seconds to fade in (longer = softer onset). */
  attack?: number
  echo?: number
}

function tone(
  freq: number,
  start: number,
  duration: number,
  { type = 'sine', volume = 0.1, to, attack = 0.01, echo = 1 }: ToneOptions = {},
) {
  const c = ctx!
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + duration)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  send(gain, echo)
  osc.start(start)
  osc.stop(start + duration + 0.05)
}

/** A soft wooden-mallet note (think marimba): a sine plus a faint, fast-fading overtone. */
function mallet(freq: number, start: number, volume = 0.1, duration = 0.6) {
  tone(freq, start, duration, { volume, attack: 0.006 })
  tone(freq * 4, start, 0.08, { volume: volume * 0.15, attack: 0.002, echo: 0.3 })
}

/** A muffled knock: a quick pitch drop, felt more than heard. */
function thud(start: number, { from = 150, to = 55, volume = 0.22, duration = 0.18 } = {}) {
  tone(from, start, duration, { volume, to, attack: 0.004, echo: 0.4 })
  noise(start, 0.04, { volume: volume * 0.4, freq: 600, q: 0.7, echo: 0.2 })
}

interface NoiseOptions {
  volume?: number
  /** Band-pass centre, or the start of the sweep. */
  freq?: number
  /** Sweep the band-pass to this frequency by the end. */
  to?: number
  q?: number
  attack?: number
  echo?: number
}

/** Filtered noise: a breath, a swish of paper, a puff of air. */
function noise(start: number, duration: number, { volume = 0.1, freq = 1200, to, q = 1, attack = 0.005, echo = 0.6 }: NoiseOptions = {}) {
  const c = ctx!
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = q
  band.frequency.setValueAtTime(freq, start)
  if (to) band.frequency.exponentialRampToValueAtTime(to, start + duration)
  const gain = c.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  src.connect(band).connect(gain)
  send(gain, echo)
  src.start(start, Math.random() * 0.4)
  src.stop(start + duration + 0.05)
}

// --- The sounds ------------------------------------------------------------------

/** Notes from a major pentatonic scale (C D E G A), so random picks always sound nice. */
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]

const SOUNDS: Record<SoundName, (t: number, length: number) => void> = {
  /** Sound turned on: a gentle rising two-note chime. */
  beep: (t) => {
    mallet(523.25, t, 0.09)
    mallet(783.99, t + 0.11, 0.08, 0.8)
  },

  /** The camera settling on something: a soft, low pop. */
  click: (t) => {
    mallet(440, t, 0.06, 0.25)
    noise(t, 0.12, { volume: 0.03, freq: 2400, to: 900, attack: 0.02, echo: 0.3 })
  },

  /** The RGB controller's button: a small, padded click. */
  switch: (t) => {
    thud(t, { from: 260, to: 120, volume: 0.12, duration: 0.08 })
    noise(t, 0.03, { volume: 0.05, freq: 3000, q: 2, echo: 0.2 })
  },

  /** Booting from the USB stick: the "device connected" chirp, then the fans spinning up as you fly in. */
  usb: (t) => {
    mallet(659.25, t, 0.07, 0.35)
    mallet(987.77, t + 0.09, 0.07, 0.6)
    tone(70, t + 0.3, 1.3, { type: 'triangle', volume: 0.035, to: 140, attack: 0.5, echo: 0.3 })
    noise(t + 0.3, 1.3, { volume: 0.035, freq: 400, to: 1400, q: 0.8, attack: 0.6, echo: 0.4 })
  },

  /** The exhaust fan spinning up and blowing you out to the Quick View: a rising whoosh. */
  exhaust: (t) => {
    tone(90, t, 0.8, { type: 'triangle', volume: 0.04, to: 220, attack: 0.25, echo: 0.3 })
    noise(t, 0.85, { volume: 0.07, freq: 500, to: 2600, q: 0.7, attack: 0.35 })
  },

  /** The CV printing: a paper swish in, one out after `length` seconds, and a chime. */
  printer: (t, length) => {
    noise(t, 0.45, { volume: 0.06, freq: 900, to: 2600, attack: 0.15 })
    const done = t + Math.max(0.5, length)
    noise(done - 0.35, 0.4, { volume: 0.07, freq: 2600, to: 800, attack: 0.12 })
    mallet(523.25, done, 0.07)
    mallet(659.25, done + 0.1, 0.07)
    mallet(783.99, done + 0.2, 0.07, 0.9)
  },

  /** A skill picked: a smooth upward glide. */
  ram: (t) => {
    tone(440, t, 0.22, { volume: 0.06, to: 660, attack: 0.03 })
    mallet(880, t + 0.08, 0.04, 0.4)
  },

  /** The cat: a soft little chirp up, then down. */
  mrrp: (t) => {
    tone(330, t, 0.17, { volume: 0.08, to: 540, attack: 0.03 })
    tone(540, t + 0.15, 0.16, { volume: 0.07, to: 420, attack: 0.02 })
  },

  /** Bolt says something: a short friendly "boo-bip", not a stream of bleeps. */
  talk: (t, length) => {
    const notes = length > 0.8 ? 3 : 2
    for (let i = 0; i < notes; i++) mallet(pick(PENTATONIC), t + i * 0.09, 0.045, 0.3)
  },
}
