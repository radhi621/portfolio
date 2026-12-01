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
    text: `Hi, I'm Bolt! Let me show you around inside ${first}'s old computer. Use Next (or the → key) to move on, and Esc to leave anytime.`,
  },
  {
    focus: 'bookshelf',
    title: 'Skills',
    text: `Every coloured RAM stick in this rack is one of ${first}'s skills — ${profile.skills.length} of them. After the tour, click a stick to pull it out and read more.`,
  },
  {
    focus: 'projects',
    title: 'Projects',
    text: `This monitor lists ${first}'s projects. Each one links to the code or a live demo.`,
  },
  {
    focus: 'laptop',
    laptopPage: 'cv',
    title: 'CV & links',
    text: `The computer holds the full CV with a PDF download. The other tabs show a live GitHub profile and ways to get in touch.`,
  },
  {
    focus: 'achievements',
    title: 'Achievements',
    text: `A few milestones ${first} is proud of.`,
  },
  {
    focus: 'corner',
    title: 'Off the clock',
    text: `The sound chip corner! Click the guitar for ${first}'s hobbies — and pet the cat on the warm battery, she knows a few fun facts.`,
  },
  {
    focus: 'door',
    title: 'In a hurry?',
    text: 'This floppy-disk door leads to Quick View: everything on one plain page. Handy to bookmark or share with your team.',
  },
  {
    focus: 'robot',
    title: "That's the tour!",
    text: 'Explore by clicking anything in the room — and try the light switch by the desk. Want to chat? Just click me.',
  },
]
