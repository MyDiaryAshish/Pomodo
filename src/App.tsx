import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './app/AppShell'
import { PwaPrompts } from './components/PwaPrompts'
import { useI18n } from './lib/locale'
import { usePrefs, useUpdatePrefs } from './lib/prefs'
import { applyTheme } from './lib/theme'

const OnboardingScreen = lazy(() =>
  import('./features/onboarding/OnboardingScreen').then((module) => ({
    default: module.OnboardingScreen,
  })),
)
const TimerScreen = lazy(() =>
  import('./features/timer/TimerScreen').then((module) => ({
    default: module.TimerScreen,
  })),
)
const TasksScreen = lazy(() =>
  import('./features/tasks/TasksScreen').then((module) => ({
    default: module.TasksScreen,
  })),
)
const SettingsScreen = lazy(() =>
  import('./features/settings/SettingsScreen').then((module) => ({
    default: module.SettingsScreen,
  })),
)

function RouteFallback() {
  return (
    <div className="soft-panel rounded-[1.8rem] p-6 text-sm text-app-text-soft">
      Loading your workspace…
    </div>
  )
}

function AppBoot() {
  const prefs = usePrefs()
  const { locale } = useI18n()

  useEffect(() => {
    applyTheme(prefs.theme)
    document.documentElement.lang = locale
  }, [locale, prefs.theme])

  return null
}

function RootGate() {
  const prefs = usePrefs()
  const updatePrefs = useUpdatePrefs()

  if (prefs.onboarded) {
    return <Navigate to="/timer" replace />
  }

  return <OnboardingScreen onFinish={() => updatePrefs({ onboarded: true })} />
}

function AppRoutes() {
  const prefs = usePrefs()

  const requireOnboarded = (element: ReactNode) =>
    prefs.onboarded ? element : <Navigate to="/" replace />

  return (
    <Routes>
      <Route path="/" element={<RootGate />} />
      <Route element={<AppShell />}>
        <Route path="/timer" element={requireOnboarded(<TimerScreen />)} />
        <Route path="/tasks" element={requireOnboarded(<TasksScreen />)} />
        <Route path="/settings" element={requireOnboarded(<SettingsScreen />)} />
        <Route path="/reports" element={requireOnboarded(<Navigate to="/timer" replace />)} />
        <Route path="/analytics" element={requireOnboarded(<Navigate to="/timer" replace />)} />
      </Route>
      <Route path="*" element={<Navigate to={prefs.onboarded ? '/timer' : '/'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <BrowserRouter>
        <AppBoot />
        <AppRoutes />
        <PwaPrompts />
      </BrowserRouter>
    </Suspense>
  )
}
