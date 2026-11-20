import { createRef, type RefObject } from 'react'

// DOM elements that live in the HUD but are positioned by the 3D scene
// (see scene/ScreenAnchor.tsx).
export const robotHintRef = createRef<HTMLDivElement>()

// Stable container for drei <Html> portals. Without it drei picks its target
// from R3F's event wiring, which changes right after mount and races the
// portal root into an empty state (content randomly missing).
export const htmlLayerRef = createRef<HTMLDivElement>() as RefObject<HTMLElement>
