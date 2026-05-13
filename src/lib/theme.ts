import type { ThemePreference } from './types'

export function resolveTheme(theme: ThemePreference) {
  if (theme === 'light' || theme === 'dark') {
    return theme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: ThemePreference) {
  const resolvedTheme = resolveTheme(theme)
  document.documentElement.dataset.theme = theme
  document.documentElement.dataset.resolvedTheme = resolvedTheme
}
