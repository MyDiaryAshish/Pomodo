import { describe, expect, it } from 'vitest'
import { DEFAULT_PREFS } from '../../lib/constants'
import {
  createInitialTimerState,
  getDurationForMode,
  getNextModeAfterCompletion,
  timerReducer,
} from './timerMachine'

describe('timerMachine', () => {
  it('hydrates a fresh focus session from preferences', () => {
    const state = createInitialTimerState(DEFAULT_PREFS, undefined)

    expect(state.mode).toBe('focus')
    expect(state.remainingSec).toBe(DEFAULT_PREFS.focusPreset * 60)
    expect(state.status).toBe('idle')
  })

  it('rotates to a long break after four focus completions', () => {
    const state = {
      mode: 'focus' as const,
      durationSec: getDurationForMode('focus', DEFAULT_PREFS),
      remainingSec: 0,
      status: 'running' as const,
      cycleCount: 3,
      startedAt: new Date().toISOString(),
    }

    const transition = getNextModeAfterCompletion('focus', state.cycleCount)
    const next = timerReducer(state, {
      type: 'complete',
      nextMode: transition.nextMode,
      nextCycleCount: transition.nextCycleCount,
      prefs: DEFAULT_PREFS,
    })

    expect(transition.nextMode).toBe('longBreak')
    expect(next.mode).toBe('longBreak')
    expect(next.cycleCount).toBe(0)
    expect(next.remainingSec).toBe(DEFAULT_PREFS.longBreakPreset * 60)
  })

  it('reconciles elapsed time after backgrounding', () => {
    const now = Date.now()
    const state = timerReducer(
      {
        mode: 'focus',
        durationSec: 1500,
        remainingSec: 1500,
        status: 'idle',
        cycleCount: 0,
      },
      { type: 'start', nowMs: now - 120_000 },
    )

    const reconciled = timerReducer(state, { type: 'reconcile', nowMs: now })
    expect(reconciled.remainingSec).toBe(1380)
  })
})
