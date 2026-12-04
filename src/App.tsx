import { lazy, Suspense } from 'react'
import { HUD } from './ui/HUD'
import { BootScreen } from './ui/BootScreen'
import { DialogueBox } from './ui/DialogueBox'
import { SkillsPanel } from './ui/SkillsPanel'
import { TerminalInput } from './ui/TerminalInput'
import { ReaderSheet } from './ui/ReaderSheet'
import { InfoCard } from './ui/InfoCard'
import { QuickView } from './ui/QuickView'
import { SkyBackdrop } from './ui/SkyBackdrop'
import { SoundEffects } from './ui/SoundEffects'
import { TourPanel } from './ui/TourPanel'
import { useStore } from './store'
import './device'

// The 3D scene (three.js and friends) is its own download, so the boot screen
// and the Quick View show straight away.
const Scene = lazy(() => import('./scene/Scene'))

/** Full-screen dark fade that hides the swap between outside and inside. */
function Fade() {
  const fading = useStore((s) => s.fading)
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-40 bg-[#0b0c12] transition-opacity duration-500"
      style={{ opacity: fading ? 1 : 0 }}
    />
  )
}

export default function App() {
  return (
    <div className="relative h-full w-full">
      {/* Painted behind the canvas, which is transparent (gl alpha) */}
      <SkyBackdrop />

      <Suspense fallback={null}>
        <Scene />
      </Suspense>

      <SoundEffects />
      <HUD />
      <DialogueBox />
      <TourPanel />
      <SkillsPanel />
      <TerminalInput />
      <ReaderSheet />
      <InfoCard />
      <Fade />
      <BootScreen />
      <QuickView />
    </div>
  )
}
