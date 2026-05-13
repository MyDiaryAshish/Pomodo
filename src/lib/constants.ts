import type { LocaleCode, Priority, TimerMode, UserPrefs } from './types'

export const APP_TITLE = 'Pomodo'
export const APP_STORAGE_KEY = 'pomodo:prefs'
export const ACTIVE_TIMER_KEY = 'pomodo:active-timer'
export const FREE_ACTIVE_TASK_LIMIT = 5

export const DEFAULT_PREFS: UserPrefs = {
  focusPreset: 25,
  shortBreakPreset: 5,
  longBreakPreset: 15,
  theme: 'system',
  locale: 'en',
  dailyGoalHours: 8,
  keepScreenOn: false,
  onboarded: false,
}

export const TIMER_PRESET_OPTIONS = {
  focus: [15, 25, 50],
  shortBreak: [5, 10, 15],
  longBreak: [15, 20, 30],
} as const

export const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus time',
  shortBreak: 'Short break',
  longBreak: 'Long break',
}

export const TASK_COLORS = [
  '#f04d37',
  '#ff8a3d',
  '#ffb347',
  '#257b57',
  '#4388ff',
  '#7d5cff',
  '#d75992',
  '#8c5a3c',
  '#404040',
  '#ff6b81',
] as const

export const TASK_ICONS = ['💻', '📚', '📋', '🎯', '🧠', '✉️', '📞', '🧩', '🌿', '🔍', '📝', '⏱️']

export const TASK_TEMPLATES = [
  { label: 'Meeting', title: 'Prep for meeting', icon: '📋', color: '#ff8a3d', category: 'Work' },
  { label: 'Email', title: 'Inbox zero sprint', icon: '✉️', color: '#4388ff', category: 'Admin' },
  { label: 'Coding', title: 'Deep coding block', icon: '💻', color: '#7d5cff', category: 'Build' },
  { label: 'Code Review', title: 'Review pull requests', icon: '🔍', color: '#257b57', category: 'Review' },
  { label: 'Deep Work', title: 'Deep work session', icon: '🧠', color: '#f04d37', category: 'Focus' },
] as const

export const PRIORITY_META: Record<
  Priority,
  { label: string; accent: string; chip: string }
> = {
  high: { label: 'High', accent: 'text-app-accent-strong', chip: 'bg-red-500/12 text-red-600 dark:text-red-300' },
  medium: { label: 'Medium', accent: 'text-app-warning', chip: 'bg-amber-500/12 text-amber-700 dark:text-amber-300' },
  low: { label: 'Low', accent: 'text-app-success', chip: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
}

export const RECURRING_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

export const LOCALE_OPTIONS: { value: LocaleCode; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'hi', label: 'हिंदी' },
]
