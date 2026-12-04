import { profile } from './profile'
import type { Focus, LaptopPage } from '../store'

// The guided tour: the camera visits each stop while Bolt narrates.
// Reorder, remove or reword stops freely — the panel and progress dots adapt.

export interface TourStep {
  /** Where the camera goes for this stop. */
  focus: Focus
  /** For the computer stop: which tab to show. */
  laptopPage?: LaptopPage
  title: string
  text: string
}

const first = profile.name.split(' ')[0]

export const tourSteps: TourStep[] = [
  {
    focus: 'robot',
    title: 'Welcome!',
    text: `Hi, I'm Bolt! Welcome inside ${first}'s PC — I live on the cooler's pump screen. Use Next (or the → key) to move on, and Esc to leave anytime.`,
  },
  {
    focus: 'memory',
    title: 'Skills',
    text: `The RAM! Each stick holds one kind of skill, and its chips are ${first}'s ${profile.skills.length} skills. After the tour, click a stick to pull it out.`,
  },
  {
    focus: 'projects',
    title: 'Projects',
    text: `The graphics card's display lists ${first}'s projects. Each one links to the code or a live demo.`,
  },
  {
    focus: 'laptop',
    laptopPage: 'cv',
    title: 'CV & links',
    text: `This little system screen holds the full CV with a PDF download. The other tabs show a live GitHub profile and ways to get in touch.`,
  },
  {
    focus: 'achievements',
    title: 'Achievements',
    text: `The sensor panel: a few milestones ${first} is proud of.`,
  },
  {
    focus: 'cat',
    title: 'Off the clock',
    text: `Up on the warm graphics card: pet the cat for fun facts, and click the guitar-pick sticker beside her for ${first}'s hobbies.`,
  },
  {
    focus: 'exit',
    title: 'In a hurry?',
    text: 'This exhaust fan blows you out to Quick View: everything on one plain page. Handy to bookmark or share with your team.',
  },
  {
    focus: 'robot',
    title: "That's the tour!",
    text: 'Explore by clicking any part — and try the RGB controller on the shroud. Want to chat? Just click me.',
  },
]
