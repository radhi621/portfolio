import { create } from 'zustand'
import { profile } from './data/profile'
import { tourSteps } from './data/tour'
import { playSound, unlockAudio } from './audio'

/** Parts inside the PC you can zoom into from the overview (besides Bolt and the system screen). */
export type Spot = 'memory' | 'projects' | 'achievements' | 'cat' | 'exit'
/** 'laptop' is the small system screen inside the case; 'monitor' is the desk monitor outside. */
export type Focus = 'overview' | 'robot' | 'laptop' | 'monitor' | Spot
export type LaptopPage = 'home' | 'cv' | 'github' | 'links'
/** Small pop-up cards that open without moving the camera. */
export type InfoCard = 'hobbies'
/** Outside = the desk with the PC on it; inside = inside the PC case. */
export type Place = 'outside' | 'inside'

/** How long the exhaust fan spins up before the Quick View appears. */
const EXIT_SPIN_MS = 800

// Going inside: the USB stick's light flickers, the monitor boots and the
// camera flies at the glass side panel, the screen fades to dark, the inside
// of the case swaps in behind the fade, then it fades back.
const ENTER_FADE_MS = 1100
const ENTER_SWITCH_MS = 1650
/** Going back outside: fade out, swap, fade in. */
const LEAVE_SWITCH_MS = 450

/** How long the printer outside takes to print the CV before it downloads. */
export const PRINT_SECONDS = 1.6

const SOUND_KEY = 'portfolio-sound'

/** Adds a section to the visited list once (the overview doesn't count). */
function visit(list: Focus[], focus: Focus) {
  return focus === 'overview' || list.includes(focus) ? list : [...list, focus]
}

/** The visitor's sound choice from an earlier visit (off unless they turned it on). */
function savedSoundOn() {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

/** Deep link: portfolio.com/#room skips the desk and starts inside the PC. */
const START_INSIDE = window.location.hash === '#room'

interface PortfolioState {
  /** The 3D scene has loaded and drawn (the boot screen waits for this). */
  sceneReady: boolean
  /** The printer outside is printing the CV. */
  printing: boolean
  /** Sound effects (off by default; remembered in this browser). */
  soundOn: boolean
  /** Whether the visitor is at the desk outside or inside the PC. */
  place: Place
  /** True while booting from the USB stick and the camera flies in. */
  entering: boolean
  /** Full-screen dark fade, used to hide the swap between outside and inside. */
  fading: boolean
  /** Where the camera is looking. */
  focus: Focus
  /** Which "app" is open on the system screen inside the case. */
  laptopPage: LaptopPage
  /** Current robot dialogue node id, or null when the chat is closed. */
  dialogueNode: string | null
  /** Label of the object under the cursor (for the tooltip). */
  hovered: string | null
  /** Hides the "click the robot" hint after the first chat. */
  hasMetRobot: boolean
  /** Skill selected on a pulled-out RAM stick. */
  selectedSkill: string | null
  /** RGB lighting (the RGB controller): rainbow when on, a calm all-white "stealth" mode when off. */
  rgbOn: boolean
  /** The plain 2D page (opened through the exhaust fan, the mouse outside or the HUD). */
  quickView: boolean
  /** The exhaust fan is spinning up to blow you out to the Quick View. */
  exitOpen: boolean
  /** Sections seen so far, in order (drives the playful stats on the LCDs and the monitor's log). */
  visited: Focus[]
  /** Index of the fun fact the cat is saying, or null when it's asleep. */
  catFact: number | null
  /** Increments on every pet, so repeated pets restart the bubble timer. */
  catPets: number
  infoCard: InfoCard | null
  /** Index into tourSteps while the guided tour runs, else null. */
  tourStep: number | null

  /** Boot from the USB stick and go inside the PC. */
  enterHouse: () => void
  /** Step back outside to the desk. */
  leaveHouse: () => void
  goOverview: () => void
  talkToRobot: () => void
  openLaptop: (page?: LaptopPage) => void
  focusOn: (spot: Spot) => void
  setLaptopPage: (page: LaptopPage) => void
  setDialogueNode: (id: string | null) => void
  setHovered: (label: string | null) => void
  selectSkill: (name: string | null) => void
  toggleRgb: () => void
  /** Spin the exhaust fan up, then show the Quick View. */
  openExit: () => void
  /** Zoom into the monitor outside, or back out. */
  focusMonitor: () => void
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
  rgbOn: true,
  quickView: false,
  exitOpen: false,
  visited: [],
  catFact: null,
  catPets: 0,
  infoCard: null,
  tourStep: null,

  enterHouse: () => {
    const s = get()
    if (s.place === 'inside' || s.entering) return
    set({ entering: true, hovered: null, focus: 'overview' })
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
    set((s) => ({
      focus: 'robot',
      visited: visit(s.visited, 'robot'),
      dialogueNode: 'start',
      hasMetRobot: true,
      hovered: null,
      selectedSkill: null,
      tourStep: null,
    })),
  openLaptop: (page) =>
    set((s) => ({
      focus: 'laptop',
      visited: visit(s.visited, 'laptop'),
      laptopPage: page ?? s.laptopPage,
      dialogueNode: null,
      hovered: null,
      tourStep: null,
    })),
  focusOn: (spot) =>
    set((s) => ({
      focus: spot,
      visited: visit(s.visited, spot),
      dialogueNode: null,
      hovered: null,
      selectedSkill: null,
      tourStep: null,
    })),
  focusMonitor: () => set((s) => ({ focus: s.focus === 'monitor' ? 'overview' : 'monitor', hovered: null })),
  setLaptopPage: (laptopPage) => set({ laptopPage }),
  setDialogueNode: (dialogueNode) => set({ dialogueNode }),
  setHovered: (hovered) => set({ hovered }),
  selectSkill: (selectedSkill) => set({ selectedSkill }),
  toggleRgb: () => set((s) => ({ rgbOn: !s.rgbOn })),

  openExit: () => {
    if (get().exitOpen) return
    set({ exitOpen: true, hovered: null })
    setTimeout(() => {
      if (get().exitOpen) get().openQuickView()
    }, EXIT_SPIN_MS)
  },
  openQuickView: () =>
    set({ quickView: true, exitOpen: true, focus: 'overview', dialogueNode: null, hovered: null, tourStep: null }),
  closeQuickView: () => set({ quickView: false, exitOpen: false }),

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
      visited: visit(s.visited, step.focus),
      laptopPage: step.laptopPage ?? s.laptopPage,
      dialogueNode: null,
      hovered: null,
      selectedSkill: null,
      infoCard: null,
    }))
  },
  endTour: () => set({ tourStep: null, focus: 'overview', dialogueNode: null }),
}))
