// ---------------------------------------------------------------------------
// Everything personal lives here. Edit this file to make the portfolio yours.
// ---------------------------------------------------------------------------

export const profile = {
  name: 'Your Name',
  role: 'Software Developer',
  location: 'City, Country',
  summary:
    'Short paragraph about who you are, what you build and what you are looking for. Two or three sentences is plenty.',

  // Used by the GitHub page on the laptop (public API, no token needed).
  // 'octocat' is GitHub's demo account — replace it with your username.
  githubUsername: 'octocat',

  links: {
    github: 'https://github.com/octocat',
    linkedin: 'https://www.linkedin.com/in/your-handle',
    email: 'you@example.com',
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

  skills: ['TypeScript', 'React', 'Three.js', 'Node.js', 'Python', 'Git'],
}

export type Profile = typeof profile
