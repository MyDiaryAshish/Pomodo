import { ACTIVE_TIMER_KEY, DEFAULT_PREFS } from '../../lib/constants'
import type { TimerMode, TimerSnapshot, TimerState, UserPrefs } from '../../lib/types'

type TimerAction =
  | { type: 'hydrate'; snapshot: TimerSnapshot; nowMs: number }
  | { type: 'syncDuration'; prefs: UserPrefs }
  | { type: 'setMode'; mode: TimerMode; prefs: UserPrefs }
  | { type: 'linkTask'; taskId?: string }
  | { type: 'start'; nowMs: number }
  | { type: 'pause'; nowMs: number }
  | { type: 'reconcile'; nowMs: number }
  | { type: 'restart' }
  | { type: 'skip'; prefs: UserPrefs }
  | { type: 'complete'; nextMode: TimerMode; nextCycleCount: number; prefs: UserPrefs }

export function getDurationForMode(mode: TimerMode, prefs = DEFAULT_PREFS) {
  if (mode === 'focus') return prefs.focusPreset * 60
  if (mode === 'shortBreak') return prefs.shortBreakPreset * 60
  return prefs.longBreakPreset * 60
}

export function loadTimerSnapshot() {
  if (typeof window === 'undefined') {
    return undefined
  }

  try {
    const raw = window.localStorage.getItem(ACTIVE_TIMER_KEY)
    return raw ? (JSON.parse(raw) as TimerSnapshot) : undefined
  } catch {
    return undefined
  }
}

export function createInitialTimerState(
  prefs: UserPrefs,
  snapshot = loadTimerSnapshot(),
): TimerState {
  if (snapshot) {
    return reconcileSnapshot(snapshot, Date.now())
  }

  return {
    mode: 'focus',
    durationSec: getDurationForMode('focus', prefs),
    remainingSec: getDurationForMode('focus', prefs),
    status: 'idle',
    cycleCount: 0,
  }
}

export function createTimerSnapshot(state: TimerState): TimerSnapshot {
  return {
    mode: state.mode,
    startedAt: state.startedAt,
    durationSec: state.durationSec,
    remainingSec: state.remainingSec,
    status: state.status,
    cycleCount: state.cycleCount,
    taskId: state.taskId,
  }
}

export function persistTimerSnapshot(state: TimerState) {
  if (typeof window === 'undefined') {
    return
  }

  if (state.status === 'idle' && !state.taskId) {
    window.localStorage.removeItem(ACTIVE_TIMER_KEY)
    return
  }

  window.localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(createTimerSnapshot(state)))
}

export function clearTimerSnapshot() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(ACTIVE_TIMER_KEY)
}

export function getNextModeAfterCompletion(mode: TimerMode, cycleCount: number) {
  if (mode === 'focus') {
    const completedFocuses = cycleCount + 1
    const isLongBreak = completedFocuses % 4 === 0

    return {
      nextMode: (isLongBreak ? 'longBreak' : 'shortBreak') as TimerMode,
      nextCycleCount: isLongBreak ? 0 : completedFocuses,
    }
  }

  return {
    nextMode: 'focus' as const,
    nextCycleCount: cycleCount,
  }
}

function reconcileSnapshot(snapshot: TimerSnapshot, nowMs: number): TimerState {
  const next: TimerState = {
    ...snapshot,
  }

  if (snapshot.status !== 'running' || !snapshot.startedAt) {
    return next
  }

  const elapsed = Math.max(0, Math.floor((nowMs - Date.parse(snapshot.startedAt)) / 1000))
  next.remainingSec = Math.max(0, snapshot.durationSec - elapsed)
  return next
}

function advanceWithoutRecording(mode: TimerMode, cycleCount: number) {
  if (mode === 'focus') {
    return {
      nextMode: 'shortBreak' as const,
      nextCycleCount: cycleCount,
    }
  }

  return {
    nextMode: 'focus' as const,
    nextCycleCount: cycleCount,
  }
}

export function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'hydrate':
      return reconcileSnapshot(action.snapshot, action.nowMs)
    case 'syncDuration': {
      if (state.status !== 'idle') {
        return state
      }

      const durationSec = getDurationForMode(state.mode, action.prefs)
      return {
        ...state,
        durationSec,
        remainingSec: durationSec,
      }
    }
    case 'setMode': {
      const durationSec = getDurationForMode(action.mode, action.prefs)
      return {
        ...state,
        mode: action.mode,
        durationSec,
        remainingSec: durationSec,
        startedAt: undefined,
        status: 'idle',
      }
    }
    case 'linkTask':
      return {
        ...state,
        taskId: action.taskId,
      }
    case 'start': {
      const elapsedSoFar = state.durationSec - state.remainingSec
      return {
        ...state,
        status: 'running',
        startedAt: new Date(action.nowMs - elapsedSoFar * 1000).toISOString(),
      }
    }
    case 'pause': {
      const reconciled = state.startedAt ? reconcileSnapshot(state, action.nowMs) : state

      return {
        ...reconciled,
        status: 'paused',
        startedAt: undefined,
      }
    }
    case 'reconcile':
      return reconcileSnapshot(state, action.nowMs)
    case 'restart':
      return {
        ...state,
        status: 'idle',
        startedAt: undefined,
        remainingSec: state.durationSec,
      }
    case 'skip': {
      const { nextMode, nextCycleCount } = advanceWithoutRecording(state.mode, state.cycleCount)
      const durationSec = getDurationForMode(nextMode, action.prefs)

      return {
        ...state,
        mode: nextMode,
        cycleCount: nextCycleCount,
        durationSec,
        remainingSec: durationSec,
        status: 'idle',
        startedAt: undefined,
      }
    }
    case 'complete': {
      const durationSec = getDurationForMode(action.nextMode, action.prefs)
      return {
        ...state,
        mode: action.nextMode,
        cycleCount: action.nextCycleCount,
        durationSec,
        remainingSec: durationSec,
        status: 'idle',
        startedAt: undefined,
        taskId: action.nextMode === 'focus' ? state.taskId : undefined,
      }
    }
    default:
      return state
  }
}
