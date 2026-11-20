import { Suspense, type RefObject } from 'react'
import { htmlLayerRef } from './ui/anchors'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scene/Experience'
import { HUD } from './ui/HUD'
import { DialogueBox } from './ui/DialogueBox'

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

      {/* drei <Html> elements (the laptop screen) render in here */}
      <div ref={htmlLayerRef as RefObject<HTMLDivElement>} className="pointer-events-none absolute inset-0 overflow-hidden" />

      <HUD />
      <DialogueBox />
    </div>
  )
}
