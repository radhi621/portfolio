import { useEffect } from 'react'
import { playSound, unlockAudio, type SoundName } from '../audio'
import { dialogue } from '../data/dialogue'
import { tourSteps } from '../data/tour'
import { REDUCED_MOTION } from '../device'
import { PRINT_SECONDS, useStore } from '../store'

// Plays the retro sound effects. Instead of wiring sounds into every object,
// this watches the store for the moments that matter (the floppy going in,
// the printer, Bolt talking...) and plays the matching sound, plus a key click
// for every button press. Nothing plays while sound is off.

/** Matches useTypewriter's speed, so Bolt's bleeps last as long as his typing. */
const TYPE_SECONDS_PER_CHAR = 0.022
const MAX_TALK_SECONDS = 1.8

function talkLength(text: string) {
  return REDUCED_MOTION ? 0.3 : Math.min(MAX_TALK_SECONDS, text.length * TYPE_SECONDS_PER_CHAR)
}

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
      if (s.entering && !prev.entering) play('floppy')
      if (s.doorOpen && !prev.doorOpen) play('eject')
      if (s.printing && !prev.printing) play('printer', PRINT_SECONDS)
      if (s.lightsOn !== prev.lightsOn) play('switch')
      if (s.catPets > prev.catPets) play('mrrp')
      if (s.selectedSkill && s.selectedSkill !== prev.selectedSkill) play('ram')
      if (s.focus !== prev.focus && s.focus !== 'overview' && s.tourStep === null) play('click')

      const line = s.dialogueNode && s.dialogueNode !== prev.dialogueNode ? dialogue[s.dialogueNode]?.text : null
      const stop = s.tourStep !== null && s.tourStep !== prev.tourStep ? tourSteps[s.tourStep]?.text : null
      if (line || stop) play('talk', talkLength(line ?? stop ?? ''))
    })

    // A key click for every button and link on the page.
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('button, a')) play('key')
    }
    document.addEventListener('click', onClick, true)

    return () => {
      window.removeEventListener('pointerdown', unlock)
      unsubscribe()
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  return null
}
