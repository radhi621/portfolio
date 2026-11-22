import { createRef } from 'react'

// DOM elements that live in the HUD but are positioned by the 3D scene
// (see scene/ScreenAnchor.tsx).
export const robotHintRef = createRef<HTMLDivElement>()
export const catBubbleRef = createRef<HTMLDivElement>()
export const doorHintRef = createRef<HTMLDivElement>()
