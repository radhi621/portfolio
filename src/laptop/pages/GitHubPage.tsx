import { useEffect, useState } from 'react'
import { profile } from '../../data/profile'

// github.com can't be shown in an iframe (it blocks embedding), so we build
// our own view from GitHub's public REST API. No token needed; the limit is
// 60 requests/hour per visitor IP, and we cache the result for the session.

interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  public_repos: number
  followers: number
  following: number
  html_url: string
}

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
}

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; user: GitHubUser; repos: GitHubRepo[] }

let cache: State | null = null

async function loadGitHub(username: string): Promise<State> {
  const api = `https://api.github.com/users/${encodeURIComponent(username)}`
  const [userRes, reposRes] = await Promise.all([fetch(api), fetch(`${api}/repos?sort=updated&per_page=12`)])
  if (!userRes.ok || !reposRes.ok) {
    const limited = userRes.status === 403 || reposRes.status === 403
    return { status: 'error', message: limited ? 'GitHub rate limit reached — try again later.' : 'Could not load GitHub.' }
  }
  const user: GitHubUser = await userRes.json()
  const repos: GitHubRepo[] = (await reposRes.json()).filter((r: GitHubRepo) => !r.fork).slice(0, 6)
  return { status: 'ready', user, repos }
}

export function GitHubPage() {
  const [state, setState] = useState<State>(cache ?? { status: 'loading' })

  useEffect(() => {
    if (cache?.status === 'ready') return
    let cancelled = false
    loadGitHub(profile.githubUsername)
      .catch(() => ({ status: 'error', message: 'Could not reach GitHub.' }) as State)
      .then((result) => {
        if (result.status === 'ready') cache = result
        if (!cancelled) setState(result)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') {
    return <div className="flex h-full items-center justify-center text-2xl text-slate-500">Loading GitHub…</div>
  }

  if (state.status === 'error') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 text-2xl text-slate-600">
        {state.message}
        <a href={profile.links.github} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
          Open GitHub in a new tab ↗
        </a>
      </div>
    )
  }

  const { user, repos } = state
  return (
    <div className="mx-auto max-w-5xl px-10 py-10">
      <div className="flex items-center gap-8">
        <img src={user.avatar_url} alt="" className="h-32 w-32 rounded-full border border-slate-200" />
        <div className="flex-1">
          <h1 className="text-4xl font-bold">{user.name ?? user.login}</h1>
          <p className="text-2xl text-slate-500">@{user.login}</p>
          {user.bio && <p className="mt-2 text-xl text-slate-700">{user.bio}</p>}
          <p className="mt-2 text-lg text-slate-500">
            {user.public_repos} repos · {user.followers} followers · {user.following} following
          </p>
        </div>
        <a
          href={user.html_url}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl bg-slate-900 px-6 py-3 text-lg font-semibold text-white hover:bg-slate-700"
        >
          View on GitHub ↗
        </a>
      </div>

      <h2 className="mt-10 mb-4 text-sm font-bold tracking-widest text-slate-500 uppercase">Recent repositories</h2>
      <div className="grid grid-cols-2 gap-5">
        {repos.map((repo) => (
          <a
            key={repo.id}
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="text-xl font-semibold text-indigo-600">{repo.name}</div>
            <p className="mt-1 line-clamp-2 min-h-[3.5rem] text-lg text-slate-600">
              {repo.description ?? 'No description'}
            </p>
            <div className="mt-3 flex gap-5 text-base text-slate-500">
              {repo.language && <span>● {repo.language}</span>}
              <span>★ {repo.stargazers_count}</span>
              <span>⑂ {repo.forks_count}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
