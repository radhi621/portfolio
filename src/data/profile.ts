// ---------------------------------------------------------------------------
// Everything personal lives here. Edit this file to make the portfolio yours.
// ---------------------------------------------------------------------------

export const profile = {
  name: 'Your Name',
  role: 'Software Developer',
  location: 'City, Country',
  summary:
    'Short paragraph about who you are, what you build and what you are looking for. Two or three sentences is plenty.',

  // Used by the GitHub page on the computer (public API, no token needed).
  // 'octocat' is GitHub's demo account — replace it with your username.
  githubUsername: 'octocat',

  links: {
    github: 'https://github.com/octocat',
    linkedin: 'https://www.linkedin.com/in/your-handle',
    email: 'you@example.com',
  },

  // Shown on the status dashboard (the system screen inside the PC).
  // Three short lines about what you're up to right now; keep them fresh.
  now: {
    building: 'This 3D portfolio — a real-scale PC you can step inside.',
    learning: 'Shaders and WebGPU.',
    reading: 'Refactoring UI, by Adam Wathan & Steve Schoger.',
  },
  // Your work status and where you are, so visitors know when you'll reply.
  // timeZone is an IANA name, e.g. 'Europe/Paris' or 'America/New_York'.
  availability: {
    open: true,
    note: 'Open to frontend & creative-dev roles.',
    timeZone: 'Europe/Paris',
  },

  // Put your PDF at public/cv.pdf and this download link will work.
  cvPdf: '/cv.pdf',

  experience: [
    {
      title: 'Job Title',
      company: 'Company',
      period: '2024 — Present',
      points: ['What you did and the impact it had.', 'Another highlight.'],
    },
    {
      title: 'Previous Role',
      company: 'Another Company',
      period: '2022 — 2024',
      points: ['A highlight from this role.'],
    },
  ],

  education: [{ degree: 'Degree / Program', school: 'University', period: '2018 — 2022' }],

  // Each skill becomes a labelled RAM stick in the memory rack, coloured by
  // category. level: 1 (learning) to 5 (expert).
  skills: [
    { name: 'TypeScript', category: 'Languages', level: 4, note: 'Main language for frontend and Node.js work.' },
    { name: 'Python', category: 'Languages', level: 3, note: 'Scripting, automation and data work.' },
    { name: 'React', category: 'Frontend', level: 4, note: 'Component-driven UIs, hooks, state management.' },
    { name: 'Three.js', category: 'Frontend', level: 3, note: 'Interactive 3D on the web — like this room!' },
    { name: 'Tailwind', category: 'Frontend', level: 4, note: 'Fast, consistent styling.' },
    { name: 'Node.js', category: 'Backend', level: 3, note: 'REST APIs and tooling.' },
    { name: 'SQL', category: 'Backend', level: 3, note: 'Schema design and queries.' },
    { name: 'Git', category: 'Tools', level: 4, note: 'Branching, reviews, CI workflows.' },
    { name: 'Docker', category: 'Tools', level: 2, note: 'Containerising apps for dev and deploy.' },
  ] as Skill[],

  // Pinned on the projects board on the back wall.
  projects: [
    {
      title: 'Project One',
      description: 'One or two sentences on what it does and why it matters.',
      tech: ['React', 'TypeScript'],
      repo: 'https://github.com/octocat/Hello-World',
      demo: '',
    },
    {
      title: 'Project Two',
      description: 'What problem it solves and your role in it.',
      tech: ['Node.js', 'SQL'],
      repo: 'https://github.com/octocat/Spoon-Knife',
      demo: '',
    },
    {
      title: 'Project Three',
      description: 'A highlight: a tricky feature, a metric, a lesson learned.',
      tech: ['Python'],
      repo: '',
      demo: 'https://example.com',
    },
    {
      title: '3D Portfolio',
      description: 'This interactive room, built with React Three Fiber.',
      tech: ['Three.js', 'React'],
      repo: '',
      demo: '',
    },
  ] as Project[],

  // Shown on the amber monitor above the desk.
  achievements: [
    { title: 'Certificate or Award', issuer: 'Issuer', year: '2025', link: '' },
    { title: 'Hackathon — 1st place', issuer: 'Event name', year: '2024', link: '' },
    { title: 'Online course', issuer: 'Platform', year: '2023', link: '' },
  ] as Achievement[],

  // The cat on the battery shares one of these each time it's petted.
  funFacts: [
    'Placeholder fun fact — edit funFacts in profile.ts!',
    'Runs on coffee and curiosity. Mostly coffee.',
    'Wrote their first line of code at age 12.',
  ],

  // Shown when clicking the guitar in the reading corner.
  hobbies: [
    { icon: '🎸', title: 'Music', text: 'Playing guitar to unwind after a long day of debugging.' },
    { icon: '🎮', title: 'Games', text: 'Strategy and indie games — great source of UI ideas.' },
    { icon: '📷', title: 'Photography', text: 'Street and travel photography.' },
  ] as Hobby[],
}

export interface Hobby {
  icon: string
  title: string
  text: string
}

export interface Skill {
  name: string
  category: string
  level: 1 | 2 | 3 | 4 | 5
  note: string
}

export interface Project {
  title: string
  description: string
  tech: string[]
  /** Leave empty to hide the button. */
  repo: string
  demo: string
}

export interface Achievement {
  title: string
  issuer: string
  year: string
  /** Optional link to the credential. */
  link: string
}

export type Profile = typeof profile
