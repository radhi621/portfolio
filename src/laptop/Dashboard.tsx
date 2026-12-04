import { useRef } from 'react'
import { profile } from '../data/profile'
import { useTouchScroll } from './useTouchScroll'
import { GitHubCard, LinksRow, MessageCard, NowCard, ReposCard, StatusCard } from './widgets'

// The system screen inside the PC: a live status dashboard, like the sensor
// screens in modern builds. It holds what the rest of the site doesn't: live
// GitHub activity, what you're up to now, your availability and local time,
// and a way to write to you. (Your intro, CV and links live on the name
// plate, the printer, the terminal and the Quick View.)
// Rendered at 1280x800 CSS px and scaled into the 3D screen.

export function Dashboard() {
  const scroller = useRef<HTMLDivElement>(null)
  useTouchScroll(scroller)
  const initials = profile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)

  return (
    <div
      ref={scroller}
      className="h-full w-full overflow-y-auto overscroll-contain bg-[#0a0d12] p-[0.9em] font-sans text-gray-100 select-text"
      style={{ fontSize: 17.5, backgroundImage: 'radial-gradient(ellipse at 85% 0%, rgb(74 222 128 / 0.08), transparent 55%)' }}
    >
      <header className="mb-[0.7em] flex items-center gap-[0.7em]">
        <div className="flex h-[2em] w-[2em] items-center justify-center rounded-[0.6em] bg-[#4ade80]/15 text-[0.9em] font-semibold text-[#4ade80]">
          {initials}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[1.05em] font-semibold text-white">{profile.name}</div>
          <div className="text-[0.7em] text-gray-400">
            {profile.role} · {profile.location}
          </div>
        </div>
        <LinksRow />
      </header>

      <div className="grid grid-cols-3 gap-[0.6em]">
        <StatusCard />
        <NowCard />
        <MessageCard className="row-span-3" />
        <GitHubCard className="col-span-2" />
        <ReposCard className="col-span-2" />
      </div>
    </div>
  )
}

/** The same widgets stacked in one column, for the phone sheet. */
export function DashboardColumn() {
  return (
    <div className="space-y-[0.7em]" style={{ fontSize: 16 }}>
      <LinksRow />
      <StatusCard />
      <NowCard />
      <GitHubCard />
      <ReposCard />
      <MessageCard />
    </div>
  )
}
