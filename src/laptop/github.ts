import { useEffect, useState } from 'react'
import { profile } from '../data/profile'

// Live GitHub data for the status dashboard, from GitHub's public REST API
// (github.com can't be embedded). No token needed: the limit is 60 requests
// an hour per visitor, and this makes 3, once per visit (cached for the
// session, and shared by every place that shows it).

interface User {
  login: string
  name: string | null
  avatar_url: string
  public_repos: number
  followers: number
  html_url: string
}

interface Repo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  fork: boolean
  pushed_at: string
}

interface Event {
  type: string
  created_at: string
  payload?: { size?: number }
}

export interface GitHubData {
  user: User
  /** Latest updated repositories (not forks). */
  recent: Repo[]
  stars: number
  /** Most used languages across your repositories, with their share (0..1). */
  languages: { name: string; share: number }[]
  /** Public activity per day, oldest first, for the last ACTIVITY_DAYS days. */
  activity: number[]
}

export type GitHubState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: GitHubData }

/** 13 weeks: as far back as GitHub's public events go. */
export const ACTIVITY_DAYS = 91

let cache: Promise<GitHubState> | null = null

async function load(username: string): Promise<GitHubState> {
  const api = `https://api.github.com/users/${encodeURIComponent(username)}`
  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetch(api),
    fetch(`${api}/repos?sort=pushed&per_page=100`),
    fetch(`${api}/events/public?per_page=100`),
  ])
  if (!userRes.ok || !reposRes.ok) {
    const limited = userRes.status === 403 || reposRes.status === 403
    return { status: 'error', message: limited ? 'GitHub rate limit reached — try again later.' : 'Could not load GitHub.' }
  }
  const user: User = await userRes.json()
  const repos: Repo[] = ((await reposRes.json()) as Repo[]).filter((r) => !r.fork)
  const events: Event[] = eventsRes.ok ? await eventsRes.json() : []

  const counts = new Map<string, number>()
  for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1)
  const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1
  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, n]) => ({ name, share: n / total }))

  // Activity per day: pushes count their commits, other events count once.
  const activity = Array<number>(ACTIVITY_DAYS).fill(0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (const e of events) {
    const day = new Date(e.created_at)
    day.setHours(0, 0, 0, 0)
    const ago = Math.round((today.getTime() - day.getTime()) / 86_400_000)
    if (ago >= 0 && ago < ACTIVITY_DAYS) activity[ACTIVITY_DAYS - 1 - ago] += e.type === 'PushEvent' ? (e.payload?.size ?? 1) : 1
  }

  return {
    status: 'ready',
    data: {
      user,
      recent: repos.slice(0, 4),
      stars: repos.reduce((n, r) => n + r.stargazers_count, 0),
      languages,
      activity,
    },
  }
}

export function useGitHub(): GitHubState {
  const [state, setState] = useState<GitHubState>({ status: 'loading' })
  useEffect(() => {
    let cancelled = false
    cache ??= load(profile.githubUsername).catch(() => ({ status: 'error', message: 'Could not reach GitHub.' }) as GitHubState)
    cache.then((result) => {
      if (result.status === 'error') cache = null // try again next time
      if (!cancelled) setState(result)
    })
    return () => {
      cancelled = true
    }
  }, [])
  return state
}

/** Colours for the language bar (GitHub-like for the common ones). */
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  HTML: '#e34c26',
  CSS: '#663399',
  Java: '#b07219',
  Go: '#00add8',
  Rust: '#dea584',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Shell: '#89e051',
  Kotlin: '#a97bff',
  Swift: '#f05138',
}
const FALLBACK = ['#4ade80', '#7dd3fc', '#c4b5fd', '#fbbf24', '#f472b6']
export const languageColor = (name: string, i: number) => LANGUAGE_COLORS[name] ?? FALLBACK[i % FALLBACK.length]
