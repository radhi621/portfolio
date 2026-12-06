// ---------------------------------------------------------------------------
// Placeholder data, committed to the repo so it builds and runs for anyone.
//
// To make the portfolio yours, copy this file to profile.local.ts (ignored by
// git) and edit the copy: the build uses profile.local.ts whenever it exists,
// so your personal details never need to be committed.
// ---------------------------------------------------------------------------

import type { ProfileData } from './profileTypes'

export const profile: ProfileData = {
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
  // Short lines about what you're up to right now; keep them fresh.
  // Leave one empty ('') to hide that row.
  now: {
    building: 'This 3D portfolio: a real-scale PC you can step inside.',
    learning: 'Something new.',
    reading: '',
  },
  // Your work status and where you are, so visitors know when you'll reply.
  // timeZone is an IANA name, e.g. 'Europe/Paris' or 'America/New_York'.
  availability: {
    open: true,
    note: 'Open to new opportunities.',
    timeZone: 'Europe/Paris',
  },

  // Put your PDF at public/cv.pdf (ignored by git) and this download link will work.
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

  // Each skill category becomes a RAM stick (four at most, eight skills each),
  // and each skill a chip on it. level: 1 (learning) to 5 (expert).
  skills: [
    { name: 'TypeScript', category: 'Languages', level: 4, note: 'Main language for frontend and Node.js work.' },
    { name: 'Python', category: 'Languages', level: 3, note: 'Scripting, automation and data work.' },
    { name: 'React', category: 'Frontend', level: 4, note: 'Component-driven UIs, hooks, state management.' },
    { name: 'Three.js', category: 'Frontend', level: 3, note: 'Interactive 3D on the web.' },
    { name: 'Node.js', category: 'Backend', level: 3, note: 'REST APIs and tooling.' },
    { name: 'SQL', category: 'Backend', level: 3, note: 'Schema design and queries.' },
    { name: 'Git', category: 'Tools', level: 4, note: 'Branching, reviews, CI workflows.' },
    { name: 'Docker', category: 'Tools', level: 2, note: 'Containerising apps for dev and deploy.' },
  ],

  // Shown on the GPU's display (projects). Leave repo or demo empty ('') to hide that button.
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
      repo: '',
      demo: '',
    },
    {
      title: 'Project Three',
      description: 'A highlight: a tricky feature, a metric, a lesson learned.',
      tech: ['Python'],
      repo: '',
      demo: '',
    },
    {
      title: '3D Portfolio',
      description: 'This interactive PC you can step inside, built with React Three Fiber.',
      tech: ['React', 'Three.js', 'TypeScript'],
      repo: '',
      demo: '',
    },
  ],

  // Shown on the sensor panel inside the case. year and link are optional ('').
  achievements: [
    { title: 'Certificate or Award', issuer: 'Issuer', year: '2025', link: '' },
    { title: 'Hackathon — 1st place', issuer: 'Event name', year: '2024', link: '' },
    { title: 'Online course', issuer: 'Platform', year: '', link: '' },
  ],

  // The cat on the graphics card shares one of these each time it's petted.
  funFacts: ['Placeholder fun fact: edit funFacts in profile.local.ts!', 'Another fun fact.', 'And a third one.'],

  // Shown when clicking the game controller next to the cat (and in the Quick view).
  hobbies: [
    { icon: '🕹️', title: 'Hobby one', text: 'A sentence about it.' },
    { icon: '🎮', title: 'Hobby two', text: 'A sentence about it.' },
    { icon: '🏋️', title: 'Hobby three', text: 'A sentence about it.' },
  ],
}
