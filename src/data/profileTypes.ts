// The shape of the personal data (see profile.example.ts for what each field does).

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
  /** Optional: leave empty to hide. */
  year: string
  /** Optional link to the credential. */
  link: string
}

export interface Job {
  title: string
  company: string
  period: string
  points: string[]
}

export interface Education {
  degree: string
  school: string
  period: string
}

export interface ProfileData {
  name: string
  role: string
  location: string
  summary: string
  githubUsername: string
  links: { github: string; linkedin: string; email: string }
  now: { building: string; learning: string; reading: string }
  availability: { open: boolean; note: string; timeZone: string }
  cvPdf: string
  experience: Job[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  achievements: Achievement[]
  funFacts: string[]
  hobbies: Hobby[]
}
