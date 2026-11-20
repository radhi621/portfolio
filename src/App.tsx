import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scene/Experience'
import { HUD } from './ui/HUD'
import { DialogueBox } from './ui/DialogueBox'
import { SkillsPanel } from './ui/SkillsPanel'
import { InfoCard } from './ui/InfoCard'
import { QuickView } from './ui/QuickView'
import { SkyBackdrop } from './ui/SkyBackdrop'
import { TourPanel } from './ui/TourPanel'

export default function App() {
  return (
    <div className="relative h-full w-full">
      {/* Painted behind the canvas, which is transparent (gl alpha) */}
      <SkyBackdrop />

      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ alpha: true }}
        // Start far away so the first camera move is a fly-in.
        camera={{ position: [16, 12, 18], fov: 40, near: 0.1, far: 100 }}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>

      <HUD />
      <DialogueBox />
      <TourPanel />
      <SkillsPanel />
      <InfoCard />
      <QuickView />
    </div>
  )
}
