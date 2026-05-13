import { useEffect, useMemo, useReducer, useRef } from 'react'
import { usePrefs } from '../../lib/prefs'
import { sessionRepository } from '../../lib/repositories'
import { type TimerMode } from '../../lib/types'
import {
  clearTimerSnapshot,
  createInitialTimerState,
  getNextModeAfterCompletion,
  persistTimerSnapshot,
  timerReducer,
} from './timerMachine'

interface WakeLockSentinelLike {
  release(): Promise<void>
}

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request(kind: 'screen'): Promise<WakeLockSentinelLike>
  }
}

export function useTimerController() {
  const prefs = usePrefs()
  const initialState = useMemo(() => createInitialTimerState(prefs), [prefs])
  const [state, dispatch] = useReducer(timerReducer, initialState)
  const completionGuard = useRef(false)
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null)

  useEffect(() => {
    dispatch({ type: 'syncDuration', prefs })
  }, [prefs])

  useEffect(() => {
    if (state.status !== 'running') {
      return undefined
    }

    const id = window.setInterval(() => {
      dispatch({ type: 'reconcile', nowMs: Date.now() })
    }, 250)

    return () => window.clearInterval(id)
  }, [state.status])

  useEffect(() => {
    persistTimerSnapshot(state)
  }, [state])

  useEffect(() => {
    if (state.status !== 'running' || state.remainingSec > 0 || completionGuard.current) {
      return
    }

    completionGuard.current = true

    const finish = async () => {
      const completedAt = new Date().toISOString()
      const startedAt =
        state.startedAt ?? new Date(Date.now() - state.durationSec * 1000).toISOString()

      await sessionRepository.createCompleted({
        taskId: state.mode === 'focus' ? state.taskId : undefined,
        mode: state.mode,
        durationSec: state.durationSec,
        startedAt,
        completedAt,
      })

      const { nextMode, nextCycleCount } = getNextModeAfterCompletion(state.mode, state.cycleCount)
      dispatch({ type: 'complete', nextMode, nextCycleCount, prefs })
      completionGuard.current = false
    }

    void finish()
  }, [prefs, state])

  useEffect(() => {
    if (!prefs.keepScreenOn || state.status !== 'running') {
      void wakeLockRef.current?.release()
      wakeLockRef.current = null
      return
    }

    const navigatorWithWakeLock = navigator as NavigatorWithWakeLock
    if (!navigatorWithWakeLock.wakeLock) {
      return
    }

    void navigatorWithWakeLock.wakeLock
      .request('screen')
      .then((lock) => {
        wakeLockRef.current = lock
      })
      .catch(() => {})

    return () => {
      void wakeLockRef.current?.release()
      wakeLockRef.current = null
    }
  }, [prefs.keepScreenOn, state.status])

  const progress = state.durationSec === 0 ? 0 : 1 - state.remainingSec / state.durationSec

  return {
    state,
    progress,
    startPauseToggle() {
      if (state.status === 'running') {
        dispatch({ type: 'pause', nowMs: Date.now() })
        return
      }

      dispatch({ type: 'start', nowMs: Date.now() })
    },
    restart() {
      dispatch({ type: 'restart' })
      clearTimerSnapshot()
    },
    skip() {
      dispatch({ type: 'skip', prefs })
    },
    setMode(mode: TimerMode) {
      dispatch({ type: 'setMode', mode, prefs })
    },
    linkTask(taskId?: string) {
      dispatch({ type: 'linkTask', taskId })
    },
  }
}
