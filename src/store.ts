import { create } from 'zustand'

export type Focus = 'overview' | 'robot' | 'laptop'
export type LaptopPage = 'home' | 'cv' | 'github' | 'links'

interface PortfolioState {
  /** Where the camera is looking. */
  focus: Focus
  /** Which "app" is open on the laptop screen. */
  laptopPage: LaptopPage
  /** Current robot dialogue node id, or null when the chat is closed. */
  dialogueNode: string | null
  /** Label of the object under the cursor (for the tooltip). */
  hovered: string | null
  /** Hides the "click the robot" hint after the first chat. */
  hasMetRobot: boolean

  goOverview: () => void
  talkToRobot: () => void
  openLaptop: (page?: LaptopPage) => void
  setLaptopPage: (page: LaptopPage) => void
  setDialogueNode: (id: string | null) => void
  setHovered: (label: string | null) => void
}

export const useStore = create<PortfolioState>((set) => ({
  focus: 'overview',
  laptopPage: 'home',
  dialogueNode: null,
  hovered: null,
  hasMetRobot: false,

  goOverview: () => set({ focus: 'overview', dialogueNode: null }),
  talkToRobot: () => set({ focus: 'robot', dialogueNode: 'start', hasMetRobot: true, hovered: null }),
  openLaptop: (page) =>
    set((s) => ({ focus: 'laptop', laptopPage: page ?? s.laptopPage, dialogueNode: null, hovered: null })),
  setLaptopPage: (laptopPage) => set({ laptopPage }),
  setDialogueNode: (dialogueNode) => set({ dialogueNode }),
  setHovered: (hovered) => set({ hovered }),
}))
