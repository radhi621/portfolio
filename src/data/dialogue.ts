import { profile } from './profile'
import type { LaptopPage } from '../store'

// The robot's conversation is a small tree of nodes. Each node has a line of
// text and a list of options. An option either jumps to another node (`next`)
// or triggers an action (open a laptop page, end the chat).

export type DialogueAction = { type: 'laptop'; page: LaptopPage } | { type: 'close' }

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
  { label: `Who is ${firstName}?`, next: 'about' },
  { label: 'Show me the CV', action: { type: 'laptop', page: 'cv' } },
  { label: 'Visit GitHub', action: { type: 'laptop', page: 'github' } },
  { label: 'Links & contact', action: { type: 'laptop', page: 'links' } },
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
      { label: 'What are the main skills?', next: 'skills' },
      { label: 'Back', next: 'menu' },
    ],
  },
  skills: {
    text: `Top skills: ${profile.skills.join(', ')}. There's more detail on the CV.`,
    options: [
      { label: 'Open the CV', action: { type: 'laptop', page: 'cv' } },
      { label: 'Back', next: 'menu' },
    ],
  },
  robot: {
    text: "I'm a few hundred lines of code and a lot of enthusiasm. I don't use an AI model — every answer was written in advance, so I never make things up!",
    options: [{ label: 'Nice! Back to the menu', next: 'menu' }],
  },
}
