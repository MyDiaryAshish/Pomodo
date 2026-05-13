import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { SegmentedControl } from '../../components/SegmentedControl'
import { MODE_LABELS } from '../../lib/constants'
import { daysAgoIso, formatClock, formatDuration, getTodayFocusSeconds, getWeekProgress } from '../../lib/format'
import { useI18n } from '../../lib/locale'
import { sessionRepository, taskRepository } from '../../lib/repositories'
import { cn } from '../../lib/utils'
import { useTimerController } from './useTimerController'

const radius = 120
const circumference = 2 * Math.PI * radius

export function TimerScreen() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const { state, progress, startPauseToggle, restart, skip, setMode, linkTask } = useTimerController()
  const tasks = useLiveQuery(async () => {
    const all = await taskRepository.listAll()
    return all.filter((task) => !task.isCompleted).slice(0, 5)
  }, [], [])
  const recentSessions = useLiveQuery(
    () => sessionRepository.listCompletedSince(daysAgoIso(6)),
    [],
    [],
  )
  const todayFocus = getTodayFocusSeconds(recentSessions)
  const weekProgress = getWeekProgress(recentSessions)
  const linkedTask = tasks.find((task) => task.id === state.taskId)

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="mb-3 inline-flex rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
            Focus engine
          </span>
          <h1 className="display-copy mb-2 text-4xl font-semibold text-app-text md:text-5xl">
            {t('timerTitle')}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-app-text-soft md:text-base">
            {t('timerBody')}
          </p>
        </div>

        <div className="soft-panel rounded-[1.6rem] px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-text-muted">
            {t('todaysFocus')}
          </p>
          <p className="display-copy mt-1 text-3xl font-semibold text-app-text">
            {formatDuration(todayFocus)}
          </p>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="glass-panel rounded-[2rem] p-5 md:p-7">
          <div className="mb-5">
            <SegmentedControl
              value={state.mode}
              onValueChange={(value) => setMode(value as keyof typeof MODE_LABELS)}
              items={[
                { value: 'focus', label: t('focusTime') },
                { value: 'shortBreak', label: t('shortBreak') },
                { value: 'longBreak', label: t('longBreak') },
              ]}
            />
          </div>

          <div className="flex flex-col items-center justify-center gap-6 py-3">
            <div className="accent-ring relative flex size-[19rem] items-center justify-center rounded-full md:size-[21rem]">
              <svg viewBox="0 0 280 280" className="size-full -rotate-90">
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="14"
                  fill="transparent"
                />
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  stroke="var(--accent)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                />
              </svg>

              <div className="absolute inset-6 rounded-full bg-app-surface-strong/90 backdrop-blur-xl" />
              <div className="absolute flex flex-col items-center px-6 text-center">
                <p className="mb-3 rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
                  {t(MODE_LABELS[state.mode] === 'Focus time' ? 'focusTime' : state.mode === 'shortBreak' ? 'shortBreak' : 'longBreak')}
                </p>
                <p className="display-copy text-[3.5rem] font-semibold leading-none text-app-text md:text-[4.2rem]">
                  {formatClock(state.remainingSec)}
                </p>
                <p className="mt-3 text-sm text-app-text-muted">
                  Focus streak in cycle: {state.cycleCount}/4
                </p>
              </div>
            </div>

            <div className="grid w-full gap-3 md:grid-cols-3">
              <button
                type="button"
                onClick={skip}
                className="rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
              >
                {t('skip')}
              </button>
              <button
                type="button"
                onClick={restart}
                className="rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
              >
                {t('restart')}
              </button>
              <button
                type="button"
                onClick={startPauseToggle}
                className="rounded-2xl bg-app-accent px-4 py-3 font-medium text-white"
              >
                {state.status === 'running' ? t('pause') : t('play')}
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5">
          <section className="soft-panel rounded-[1.8rem] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-app-text-muted">{t('selectTask')}</p>
                <p className="display-copy text-2xl font-semibold text-app-text">
                  {linkedTask ? linkedTask.title : t('noTaskLinked')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="rounded-full bg-app-accent-soft px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent"
              >
                {t('openPlanner')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => linkTask(undefined)}
                className={cn(
                  'rounded-full border px-3 py-2 text-sm font-medium',
                  !state.taskId
                    ? 'border-app-accent bg-app-accent text-white'
                    : 'border-app-panel-border bg-app-surface text-app-text',
                )}
              >
                No task
              </button>
              {tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => linkTask(task.id)}
                  className={cn(
                    'rounded-full border px-3 py-2 text-sm font-medium',
                    state.taskId === task.id
                      ? 'border-app-accent bg-app-accent text-white'
                      : 'border-app-panel-border bg-app-surface text-app-text',
                  )}
                >
                  {task.icon} {task.title}
                </button>
              ))}
            </div>
          </section>

          <section className="soft-panel rounded-[1.8rem] p-5">
            <div className="mb-4">
              <p className="text-sm text-app-text-muted">This week</p>
              <p className="display-copy text-2xl font-semibold text-app-text">
                Keep the streak visible
              </p>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekProgress.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-2">
                  <div
                    className={cn(
                      'flex size-10 items-center justify-center rounded-2xl border text-sm font-semibold transition',
                      day.completed
                        ? 'border-app-accent bg-app-accent text-white'
                        : 'border-app-panel-border bg-app-surface text-app-text-muted',
                    )}
                  >
                    {day.label.slice(0, 1)}
                  </div>
                  <span className="text-xs text-app-text-muted">{day.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  )
}
