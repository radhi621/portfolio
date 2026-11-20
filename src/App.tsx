import { Suspense, type RefObject } from 'react'
import { htmlLayerRef } from './ui/anchors'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scene/Experience'
import { HUD } from './ui/HUD'
import { DialogueBox } from './ui/DialogueBox'
import { SkillsPanel } from './ui/SkillsPanel'

export default function App() {
  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        // Start far away so the first camera move is a fly-in.
        camera={{ position: [16, 12, 18], fov: 40, near: 0.1, far: 100 }}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>

      {/* drei <Html> surfaces (laptop, wall boards) render in here. `isolate` keeps
          their z-indexes inside this layer so they never cover the HUD. */}
      <div
        ref={htmlLayerRef as RefObject<HTMLDivElement>}
        className="pointer-events-none absolute inset-0 isolate overflow-hidden"
      />

      <HUD />
      <DialogueBox />
      <SkillsPanel />
    </div>
  )
}
