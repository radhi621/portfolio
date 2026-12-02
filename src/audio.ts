// Retro sound effects, synthesised with the Web Audio API (no sound files):
// short square-wave bleeps and filtered noise bursts, like an old PC speaker.
// The AudioContext is only created once the visitor turns sound on, which is
// always a click, so browsers allow it to play.

export type SoundName =
  | 'beep'
  | 'click'
  | 'key'
  | 'switch'
  | 'floppy'
  | 'eject'
  | 'printer'
  | 'ram'
  | 'mrrp'
  | 'talk'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null

/** Create (or wake up) the audio engine. Call from a click handler. */
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.35
    master.connect(ctx.destination)
    // One second of white noise, reused for every click and buzz.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

/** Play a sound now. Does nothing until unlockAudio() has run. */
export function playSound(name: SoundName, options: { length?: number } = {}) {
  if (!ctx || !master) return
  const t = ctx.currentTime + 0.01
  SOUNDS[name](t, options.length ?? 1)
}

// --- Building blocks -----------------------------------------------------------

interface ToneOptions {
  type?: OscillatorType
  volume?: number
  /** Slide to this frequency by the end. */
  to?: number
}

function tone(freq: number, start: number, duration: number, { type = 'square', volume = 0.08, to }: ToneOptions = {}) {
  const c = ctx!
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + duration)
  // Quick attack and decay so there are no clicks at the edges.
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain).connect(master!)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

function noise(start: number, duration: number, { volume = 0.2, filter = 'bandpass' as BiquadFilterType, freq = 2500 } = {}) {
  const c = ctx!
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  const shape = c.createBiquadFilter()
  shape.type = filter
  shape.frequency.value = freq
  const gain = c.createGain()
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  src.connect(shape).connect(gain).connect(master!)
  src.start(start, Math.random() * 0.5)
  src.stop(start + duration + 0.02)
}

// --- The sounds ------------------------------------------------------------------

const TALK_NOTES = [523, 587, 659, 784, 880, 988]

const SOUNDS: Record<SoundName, (t: number, length: number) => void> = {
  /** The PC speaker's power-on beep (played when sound is turned on). */
  beep: (t) => tone(1000, t, 0.16, { volume: 0.07 }),

  /** A UI button. */
  click: (t) => {
    noise(t, 0.02, { volume: 0.25, filter: 'highpass', freq: 2000 })
    tone(1800, t, 0.015, { volume: 0.03 })
  },

  /** A chunky keyboard key. */
  key: (t) => {
    noise(t, 0.035, { volume: 0.3, freq: 3200 })
    tone(700, t, 0.025, { volume: 0.03, type: 'triangle' })
  },

  /** The wall's rocker switch. */
  switch: (t) => {
    noise(t, 0.03, { volume: 0.4, filter: 'lowpass', freq: 1500 })
    tone(140, t, 0.05, { volume: 0.06 })
  },

  /** Disk goes in: a clunk, the drive head seeking, and the motor spinning up. */
  floppy: (t) => {
    noise(t, 0.08, { volume: 0.5, filter: 'lowpass', freq: 700 })
    for (let i = 0; i < 7; i++) tone(110 + (i % 2) * 30, t + 0.18 + i * 0.07, 0.03, { volume: 0.07 })
    tone(55, t + 0.15, 1.1, { type: 'sawtooth', volume: 0.035, to: 75 })
  },

  /** Disk comes out: a springy clunk. */
  eject: (t) => {
    noise(t, 0.06, { volume: 0.45, filter: 'lowpass', freq: 900 })
    tone(260, t + 0.02, 0.12, { volume: 0.05, to: 130 })
  },

  /** Dot-matrix printing for `length` seconds, ending with a carriage return. */
  printer: (t, length) => {
    for (let s = 0; s < length; s += 0.045) {
      noise(t + s, 0.025, { volume: 0.22, freq: 2600 })
      tone(380 + Math.random() * 320, t + s, 0.02, { volume: 0.02 })
    }
    tone(170, t + length, 0.22, { type: 'sawtooth', volume: 0.04, to: 85 })
  },

  /** A RAM stick sliding out of its slot. */
  ram: (t) => {
    noise(t, 0.04, { volume: 0.3, freq: 1800 })
    tone(900, t + 0.03, 0.06, { volume: 0.04, to: 1300 })
  },

  /** The cat: a little rising chirp, then a fall. */
  mrrp: (t) => {
    tone(320, t, 0.16, { type: 'triangle', volume: 0.1, to: 560 })
    tone(560, t + 0.16, 0.12, { type: 'triangle', volume: 0.08, to: 430 })
  },

  /** Bolt talking: `length` seconds of random bleeps. */
  talk: (t, length) => {
    for (let s = 0; s < length; s += 0.075) {
      tone(TALK_NOTES[Math.floor(Math.random() * TALK_NOTES.length)], t + s, 0.05, { volume: 0.045 })
    }
  },
}
