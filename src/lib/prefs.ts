import { useSyncExternalStore } from 'react'
import { APP_STORAGE_KEY, DEFAULT_PREFS } from './constants'
import type { PrefsStore, UserPrefs } from './types'

const listeners = new Set<() => void>()

function loadPrefs(): UserPrefs {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFS
  }

  try {
    const raw = window.localStorage.getItem(APP_STORAGE_KEY)
    if (!raw) {
      return DEFAULT_PREFS
    }

    return {
      ...DEFAULT_PREFS,
      ...JSON.parse(raw),
    } satisfies UserPrefs
  } catch {
    return DEFAULT_PREFS
  }
}

let currentPrefs = loadPrefs()

function notify() {
  listeners.forEach((listener) => listener())
}

function persist(next: UserPrefs) {
  currentPrefs = next
  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(next))
  notify()
  return next
}

function onStorage(event: StorageEvent) {
  if (event.key !== APP_STORAGE_KEY) {
    return
  }

  currentPrefs = loadPrefs()
  notify()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', onStorage)
}

export const prefsStore: PrefsStore = {
  get() {
    return currentPrefs
  },
  patch(patch) {
    return persist({
      ...currentPrefs,
      ...patch,
    })
  },
  set(next) {
    return persist(next)
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function usePrefs() {
  return useSyncExternalStore(prefsStore.subscribe, prefsStore.get, prefsStore.get)
}

export function useUpdatePrefs() {
  return prefsStore.patch
}

export function resetPrefsStore() {
  currentPrefs = DEFAULT_PREFS
}
