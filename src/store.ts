import { create } from 'zustand'

/** Objects you can zoom into from the overview (besides the robot and laptop). */
export type Spot = 'bookshelf' | 'projects' | 'achievements'
export type Focus = 'overview' | 'robot' | 'laptop' | Spot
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
  /** Skill whose book is pulled off the shelf. */
  selectedSkill: string | null

  goOverview: () => void
  talkToRobot: () => void
  openLaptop: (page?: LaptopPage) => void
  focusOn: (spot: Spot) => void
  setLaptopPage: (page: LaptopPage) => void
  setDialogueNode: (id: string | null) => void
  setHovered: (label: string | null) => void
  selectSkill: (name: string | null) => void
}

export const useStore = create<PortfolioState>((set) => ({
  focus: 'overview',
  laptopPage: 'home',
  dialogueNode: null,
  hovered: null,
  hasMetRobot: false,
  selectedSkill: null,

  goOverview: () => set({ focus: 'overview', dialogueNode: null, selectedSkill: null }),
  talkToRobot: () =>
    set({ focus: 'robot', dialogueNode: 'start', hasMetRobot: true, hovered: null, selectedSkill: null }),
  openLaptop: (page) =>
    set((s) => ({ focus: 'laptop', laptopPage: page ?? s.laptopPage, dialogueNode: null, hovered: null })),
  focusOn: (spot) => set({ focus: spot, dialogueNode: null, hovered: null, selectedSkill: null }),
  setLaptopPage: (laptopPage) => set({ laptopPage }),
  setDialogueNode: (dialogueNode) => set({ dialogueNode }),
  setHovered: (hovered) => set({ hovered }),
  selectSkill: (selectedSkill) => set({ selectedSkill }),
}))
