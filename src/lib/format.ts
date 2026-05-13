import type { SessionRecord, TaskRecord } from './types'

export function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds)
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

export function getTaskProgress(task: TaskRecord) {
  if (task.subtasks.length === 0) {
    return { completed: 0, total: 0, ratio: 0 }
  }

  const completed = task.subtasks.filter((item) => item.isCompleted).length

  return {
    completed,
    total: task.subtasks.length,
    ratio: completed / task.subtasks.length,
  }
}

export function getTodayFocusSeconds(sessions: SessionRecord[]) {
  const today = new Date().toISOString().slice(0, 10)

  return sessions
    .filter((session) => session.mode === 'focus' && session.completedAt?.slice(0, 10) === today)
    .reduce((sum, session) => sum + session.durationSec, 0)
}

export function startOfDayIso(date = new Date()) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next.toISOString()
}

export function daysAgoIso(days: number) {
  const next = new Date()
  next.setDate(next.getDate() - days)
  next.setHours(0, 0, 0, 0)
  return next.toISOString()
}

export function getWeekProgress(sessions: SessionRecord[]) {
  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
  const items = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = date.toISOString().slice(0, 10)

    const completed = sessions.some(
      (session) => session.mode === 'focus' && session.completedAt?.slice(0, 10) === key,
    )

    return {
      key,
      label: formatter.format(date).slice(0, 3),
      completed,
    }
  })

  return items
}
