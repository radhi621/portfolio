import { useEffect } from 'react'
import { playSound, unlockAudio, type SoundName } from '../audio'
import { dialogue } from '../data/dialogue'
import { tourSteps } from '../data/tour'
import { PRINT_SECONDS, useStore } from '../store'

// Plays the sound effects. Instead of wiring sounds into every object, this
// watches the store for the moments that matter (booting from the USB stick, the
// printer, Bolt talking...) and plays the matching sound. Plain button presses
// stay silent on purpose. Nothing plays while sound is off.

/** Lines longer than this get Bolt's three-note chirp instead of two. */
const LONG_LINE_CHARS = 40

export function SoundEffects() {
  useEffect(() => {
    // A visitor who turned sound on during an earlier visit: wake the audio
    // engine on their first click (browsers won't start it before one).
    const unlock = () => {
      if (useStore.getState().soundOn) unlockAudio()
    }
    window.addEventListener('pointerdown', unlock, { once: true })

    const play = (name: SoundName, length?: number) => {
      if (useStore.getState().soundOn) playSound(name, { length })
    }

    const unsubscribe = useStore.subscribe((s, prev) => {
      if (s.entering && !prev.entering) play('usb')
      if (s.exitOpen && !prev.exitOpen) play('exhaust')
      if (s.printing && !prev.printing) play('printer', PRINT_SECONDS)
      if (s.rgbOn !== prev.rgbOn) play('switch')
      if (s.catPets > prev.catPets) play('mrrp')
      if (s.selectedSkill && s.selectedSkill !== prev.selectedSkill) play('ram')
      if (s.focus !== prev.focus && s.focus !== 'overview' && s.tourStep === null) play('click')

      const line = s.dialogueNode && s.dialogueNode !== prev.dialogueNode ? dialogue[s.dialogueNode]?.text : null
      const stop = s.tourStep !== null && s.tourStep !== prev.tourStep ? tourSteps[s.tourStep]?.text : null
      const said = line ?? stop
      if (said) play('talk', said.length > LONG_LINE_CHARS ? 1 : 0)
    })

    return () => {
      window.removeEventListener('pointerdown', unlock)
      unsubscribe()
    }
  }, [])

  return null
}
