import { create } from 'zustand'
import { profile } from './data/profile'
import { tourSteps } from './data/tour'
import { playSound, unlockAudio } from './audio'

/** Objects you can zoom into from the overview (besides the robot and laptop). */
export type Spot = 'bookshelf' | 'projects' | 'achievements' | 'corner' | 'door'
export type Focus = 'overview' | 'robot' | 'laptop' | Spot
export type LaptopPage = 'home' | 'cv' | 'github' | 'links'
/** Small pop-up cards that open without moving the camera. */
export type InfoCard = 'hobbies'
/** Outside = the retro-computer house; inside = the room. */
export type Place = 'outside' | 'inside'

/** How long the door takes to swing open before the Quick View appears. */
const DOOR_OPEN_MS = 650

// Going inside: the floppy door slides open and the camera flies at it, the
// screen fades to dark, the room swaps in behind the fade, then it fades back.
const ENTER_FADE_MS = 700
const ENTER_SWITCH_MS = 1250
/** Going back outside: fade out, swap, fade in. */
const LEAVE_SWITCH_MS = 450

/** How long the printer outside takes to print the CV before it downloads. */
export const PRINT_SECONDS = 1.6

const SOUND_KEY = 'portfolio-sound'

/** The visitor's sound choice from an earlier visit (off unless they turned it on). */
function savedSoundOn() {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

/** Deep link: portfolio.com/#room skips the house and starts in the room. */
const START_INSIDE = window.location.hash === '#room'

interface PortfolioState {
  /** The 3D scene has loaded and drawn (the boot screen waits for this). */
  sceneReady: boolean
  /** The printer outside is printing the CV. */
  printing: boolean
  /** Retro sound effects (off by default; remembered in this browser). */
  soundOn: boolean
  /** Whether the visitor is outside the house or inside the room. */
  place: Place
  /** True while the floppy door opens and the camera flies in. */
  entering: boolean
  /** Full-screen dark fade, used to hide the swap between outside and inside. */
  fading: boolean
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
  /** Room lights (wall switch). Off = night mode: only the lamps and screens glow. */
  lightsOn: boolean
  /** The plain 2D page (opened through the door). */
  quickView: boolean
  doorOpen: boolean
  /** Index of the fun fact the cat is saying, or null when it's asleep. */
  catFact: number | null
  /** Increments on every pet, so repeated pets restart the bubble timer. */
  catPets: number
  infoCard: InfoCard | null
  /** Index into tourSteps while the guided tour runs, else null. */
  tourStep: number | null

  /** Open the floppy door and go into the room. */
  enterHouse: () => void
  /** Step back outside to the house. */
  leaveHouse: () => void
  goOverview: () => void
  talkToRobot: () => void
  openLaptop: (page?: LaptopPage) => void
  focusOn: (spot: Spot) => void
  setLaptopPage: (page: LaptopPage) => void
  setDialogueNode: (id: string | null) => void
  setHovered: (label: string | null) => void
  selectSkill: (name: string | null) => void
  toggleLights: () => void
  /** Swing the door open, then show the Quick View. */
  openDoor: () => void
  openQuickView: () => void
  closeQuickView: () => void
  petCat: () => void
  setSceneReady: () => void
  /** Print the CV on the printer outside (it then downloads the PDF). */
  printCv: () => void
  finishPrint: () => void
  /** Turn sound on or off. Call from a click: browsers only start audio after one. */
  toggleSound: () => void
  hideCatFact: () => void
  setInfoCard: (card: InfoCard | null) => void
  startTour: () => void
  /** Go to a tour stop; past the last one ends the tour. */
  goToTourStep: (index: number) => void
  endTour: () => void
}

export const useStore = create<PortfolioState>((set, get) => ({
  sceneReady: false,
  printing: false,
  soundOn: savedSoundOn(),
  place: START_INSIDE ? 'inside' : 'outside',
  entering: false,
  fading: false,
  focus: 'overview',
  laptopPage: 'home',
  dialogueNode: null,
  hovered: null,
  hasMetRobot: false,
  selectedSkill: null,
  lightsOn: true,
  quickView: false,
  doorOpen: false,
  catFact: null,
  catPets: 0,
  infoCard: null,
  tourStep: null,

  enterHouse: () => {
    const s = get()
    if (s.place === 'inside' || s.entering) return
    set({ entering: true, hovered: null })
    setTimeout(() => set({ fading: true }), ENTER_FADE_MS)
    setTimeout(() => set({ place: 'inside', entering: false, fading: false, focus: 'overview' }), ENTER_SWITCH_MS)
  },
  leaveHouse: () => {
    const s = get()
    if (s.place === 'outside' || s.fading) return
    set({
      fading: true,
      focus: 'overview',
      dialogueNode: null,
      selectedSkill: null,
      infoCard: null,
      tourStep: null,
      hovered: null,
    })
    setTimeout(() => set({ place: 'outside', fading: false }), LEAVE_SWITCH_MS)
  },

  // Any navigation the visitor does themselves ends the tour (tourStep: null).
  goOverview: () => set({ focus: 'overview', dialogueNode: null, selectedSkill: null, tourStep: null }),
  talkToRobot: () =>
    set({
      focus: 'robot',
      dialogueNode: 'start',
      hasMetRobot: true,
      hovered: null,
      selectedSkill: null,
      tourStep: null,
    }),
  openLaptop: (page) =>
    set((s) => ({
      focus: 'laptop',
      laptopPage: page ?? s.laptopPage,
      dialogueNode: null,
      hovered: null,
      tourStep: null,
    })),
  focusOn: (spot) => set({ focus: spot, dialogueNode: null, hovered: null, selectedSkill: null, tourStep: null }),
  setLaptopPage: (laptopPage) => set({ laptopPage }),
  setDialogueNode: (dialogueNode) => set({ dialogueNode }),
  setHovered: (hovered) => set({ hovered }),
  selectSkill: (selectedSkill) => set({ selectedSkill }),
  toggleLights: () => set((s) => ({ lightsOn: !s.lightsOn })),

  openDoor: () => {
    if (get().doorOpen) return
    set({ doorOpen: true, hovered: null })
    setTimeout(() => {
      if (get().doorOpen) get().openQuickView()
    }, DOOR_OPEN_MS)
  },
  openQuickView: () =>
    set({ quickView: true, doorOpen: true, focus: 'overview', dialogueNode: null, hovered: null, tourStep: null }),
  closeQuickView: () => set({ quickView: false, doorOpen: false }),

  petCat: () => set((s) => ({ catPets: s.catPets + 1, catFact: s.catPets % profile.funFacts.length })),
  hideCatFact: () => set({ catFact: null }),
  setInfoCard: (infoCard) => set({ infoCard, dialogueNode: null, hovered: null }),
  setSceneReady: () => set({ sceneReady: true }),
  printCv: () => set({ printing: true, hovered: null }),
  finishPrint: () => set({ printing: false }),
  toggleSound: () => {
    const soundOn = !get().soundOn
    if (soundOn) {
      unlockAudio()
      playSound('beep')
    }
    try {
      window.localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off')
    } catch {
      // Storage blocked (private mode): the choice just isn't remembered.
    }
    set({ soundOn })
  },

  startTour: () => {
    set({ hasMetRobot: true })
    get().goToTourStep(0)
  },
  goToTourStep: (index) => {
    if (index < 0) return
    const step = tourSteps[index]
    if (!step) return get().endTour()
    set((s) => ({
      tourStep: index,
      focus: step.focus,
      laptopPage: step.laptopPage ?? s.laptopPage,
      dialogueNode: null,
      hovered: null,
      selectedSkill: null,
      infoCard: null,
    }))
  },
  endTour: () => set({ tourStep: null, focus: 'overview', dialogueNode: null }),
}))
