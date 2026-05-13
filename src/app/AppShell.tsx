import { NavLink, Outlet } from 'react-router-dom'
import { APP_TITLE } from '../lib/constants'
import { useI18n } from '../lib/locale'
import { cn } from '../lib/utils'

const navItems = [
  { to: '/timer', icon: '⏱', key: 'navTimer' as const },
  { to: '/tasks', icon: '✓', key: 'navTasks' as const },
  { to: '/settings', icon: '⚙', key: 'navSettings' as const },
]

export function AppShell() {
  const { t } = useI18n()

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 md:px-6 md:py-6">
      <div className="glass-panel relative flex min-h-[calc(100vh-2rem)] flex-1 overflow-hidden rounded-[2rem] md:min-h-[calc(100vh-3rem)]">
        <aside className="hidden w-[18rem] flex-col border-r border-app-panel-border/80 px-6 py-7 md:flex">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-app-accent text-xl text-white shadow-lg shadow-red-500/30">
              ⏳
            </div>
            <div>
              <p className="display-copy text-xl font-semibold text-app-text">{APP_TITLE}</p>
              <p className="text-sm text-app-text-muted">Local-first focus ritual</p>
            </div>
          </div>

          <div className="mb-8 rounded-[1.5rem] bg-app-accent-soft p-4 text-sm text-app-text-soft">
            <p className="mb-2 display-copy text-lg font-semibold text-app-text">
              Focus without the noise
            </p>
            <p>Build momentum with an installable workspace that keeps tasks, time, and settings in one calm loop.</p>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                    isActive
                      ? 'bg-app-accent text-white shadow-lg shadow-red-500/25'
                      : 'text-app-text-soft hover:bg-white/40 hover:text-app-text dark:hover:bg-white/4',
                  )
                }
              >
                <span className="text-lg">{item.icon}</span>
                <span>{t(item.key)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-[1.5rem] border border-app-panel-border/80 bg-app-surface p-4 text-sm text-app-text-muted">
            <p className="mb-1 font-semibold text-app-text">v1 web MVP</p>
            <p>Timer, tasks, settings, and PWA installability are live in this foundation build.</p>
          </div>
        </aside>

        <div className="relative flex min-h-full flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-app-panel-border/70 px-5 py-4 md:hidden">
            <div>
              <p className="display-copy text-2xl font-semibold text-app-text">{APP_TITLE}</p>
              <p className="text-sm text-app-text-muted">Focus planner</p>
            </div>
            <div className="rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
              PWA
            </div>
          </div>

          <main className="flex-1 overflow-y-auto px-5 pb-28 pt-5 md:px-8 md:pb-8 md:pt-8">
            <Outlet />
          </main>
        </div>
      </div>

      <nav className="glass-panel fixed inset-x-4 bottom-4 z-40 flex items-center justify-between rounded-[1.5rem] px-3 py-3 md:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex min-w-[5rem] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs font-medium transition',
                isActive ? 'bg-app-accent text-white' : 'text-app-text-soft',
              )
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span>{t(item.key)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
