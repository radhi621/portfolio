import { profile } from './profile'
import type { InfoCard, LaptopPage, Spot } from '../store'

// The robot's conversation is a small tree of nodes. Each node has a line of
// text and a list of options. An option either jumps to another node (`next`)
// or triggers an action (open a laptop page, fly to an object, end the chat).

export type DialogueAction =
  | { type: 'laptop'; page: LaptopPage }
  | { type: 'focus'; spot: Spot }
  | { type: 'card'; card: InfoCard }
  | { type: 'quickview' }
  | { type: 'tour' }
  | { type: 'close' }

export interface DialogueOption {
  label: string
  next?: string
  action?: DialogueAction
}

export interface DialogueNode {
  text: string
  options: DialogueOption[]
}

const firstName = profile.name.split(' ')[0]

const mainMenu: DialogueOption[] = [
  { label: 'Give me the tour!', action: { type: 'tour' } },
  { label: `Who is ${firstName}?`, next: 'about' },
  { label: 'Skills', action: { type: 'focus', spot: 'memory' } },
  { label: 'Projects', action: { type: 'focus', spot: 'projects' } },
  { label: 'Show me the CV', action: { type: 'laptop', page: 'cv' } },
  { label: 'Visit GitHub', action: { type: 'laptop', page: 'github' } },
  { label: 'Links & contact', action: { type: 'laptop', page: 'links' } },
  { label: 'In a hurry? Quick view', action: { type: 'quickview' } },
  { label: 'Who are you?', next: 'robot' },
  { label: 'Bye!', action: { type: 'close' } },
]

export const dialogue: Record<string, DialogueNode> = {
  start: {
    text: `Beep boop! Hi there, I'm Bolt — ${firstName}'s assistant. What would you like to know?`,
    options: mainMenu,
  },
  menu: {
    text: 'Anything else I can help with?',
    options: mainMenu,
  },
  about: {
    text: `${profile.name} is a ${profile.role} based in ${profile.location}. ${profile.summary}`,
    options: [
      { label: 'Read the full CV', action: { type: 'laptop', page: 'cv' } },
      { label: 'Main skills?', next: 'skills' },
      { label: 'Any achievements?', action: { type: 'focus', spot: 'achievements' } },
      { label: 'Hobbies?', action: { type: 'card', card: 'hobbies' } },
      { label: 'Tell me a fun fact', next: 'funfact' },
      { label: 'Back', next: 'menu' },
    ],
  },
  skills: {
    text: `Top skills: ${profile.skills.map((s) => s.name).join(', ')}. Each RAM stick holds one kind, and its chips are the skills!`,
    options: [
      { label: 'Show me the RAM', action: { type: 'focus', spot: 'memory' } },
      { label: 'Back', next: 'menu' },
    ],
  },
  funfact: {
    text: `${profile.funFacts[0]} Psst — pet the cat on the graphics card for more!`,
    options: [{ label: 'Back to the menu', next: 'menu' }],
  },
  robot: {
    text: "I'm a few hundred lines of code and a lot of enthusiasm. I live in the cooler's pump screen, so I'm always the coolest one here. I don't use an AI model — every answer was written in advance, so I never make things up!",
    options: [{ label: 'Nice! Back to the menu', next: 'menu' }],
  },
}
