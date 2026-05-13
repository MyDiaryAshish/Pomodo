import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_PREFS } from './constants'
import { prefsStore, resetPrefsStore } from './prefs'

describe('prefsStore', () => {
  beforeEach(() => {
    localStorage.clear()
    resetPrefsStore()
  })

  it('persists incremental preference updates', () => {
    prefsStore.patch({ theme: 'dark', dailyGoalHours: 6 })
    const next = prefsStore.get()

    expect(next.theme).toBe('dark')
    expect(next.dailyGoalHours).toBe(6)
    expect(JSON.parse(localStorage.getItem('pomodo:prefs') ?? '{}').theme).toBe('dark')
  })

  it('keeps defaults for unspecified fields', () => {
    const next = prefsStore.get()
    expect(next.focusPreset).toBe(DEFAULT_PREFS.focusPreset)
    expect(next.locale).toBe(DEFAULT_PREFS.locale)
  })
})
