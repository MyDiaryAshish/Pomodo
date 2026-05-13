import * as Switch from '@radix-ui/react-switch'
import { useLiveQuery } from 'dexie-react-hooks'
import { SegmentedControl } from '../../components/SegmentedControl'
import { LOCALE_OPTIONS, TIMER_PRESET_OPTIONS } from '../../lib/constants'
import { formatDuration } from '../../lib/format'
import { useI18n } from '../../lib/locale'
import { usePrefs, useUpdatePrefs } from '../../lib/prefs'
import { sessionRepository, taskRepository } from '../../lib/repositories'

export function SettingsScreen() {
  const prefs = usePrefs()
  const updatePrefs = useUpdatePrefs()
  const { t } = useI18n()
  const tasks = useLiveQuery(() => taskRepository.listAll(), [], [])
  const sessions = useLiveQuery(() => sessionRepository.listAllCompleted(), [], [])

  const totalMinutes = Math.round(
    sessions.reduce((sum, session) => sum + session.durationSec, 0) / 60,
  )

  return (
    <section className="space-y-6">
      <header>
        <span className="mb-3 inline-flex rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
          Personalize
        </span>
        <h1 className="display-copy mb-2 text-4xl font-semibold text-app-text md:text-5xl">
          {t('settingsTitle')}
        </h1>
        <p className="max-w-2xl text-sm leading-7 text-app-text-soft md:text-base">
          {t('settingsBody')}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="soft-panel rounded-[1.6rem] p-4">
          <p className="text-sm text-app-text-muted">Tasks</p>
          <p className="display-copy text-3xl font-semibold text-app-text">{tasks.length}</p>
        </div>
        <div className="soft-panel rounded-[1.6rem] p-4">
          <p className="text-sm text-app-text-muted">Sessions</p>
          <p className="display-copy text-3xl font-semibold text-app-text">{sessions.length}</p>
        </div>
        <div className="soft-panel rounded-[1.6rem] p-4">
          <p className="text-sm text-app-text-muted">Minutes tracked</p>
          <p className="display-copy text-3xl font-semibold text-app-text">
            {formatDuration(totalMinutes * 60)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="glass-panel rounded-[2rem] p-5">
          <div className="space-y-5">
            <div>
              <p className="mb-3 text-sm font-medium text-app-text">{t('focusPreset')}</p>
              <SegmentedControl
                value={String(prefs.focusPreset)}
                onValueChange={(value) => updatePrefs({ focusPreset: Number(value) })}
                items={TIMER_PRESET_OPTIONS.focus.map((value) => ({
                  value: String(value),
                  label: `${value}m`,
                }))}
              />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-app-text">{t('shortBreakPreset')}</p>
              <SegmentedControl
                value={String(prefs.shortBreakPreset)}
                onValueChange={(value) => updatePrefs({ shortBreakPreset: Number(value) })}
                items={TIMER_PRESET_OPTIONS.shortBreak.map((value) => ({
                  value: String(value),
                  label: `${value}m`,
                }))}
              />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-app-text">{t('longBreakPreset')}</p>
              <SegmentedControl
                value={String(prefs.longBreakPreset)}
                onValueChange={(value) => updatePrefs({ longBreakPreset: Number(value) })}
                items={TIMER_PRESET_OPTIONS.longBreak.map((value) => ({
                  value: String(value),
                  label: `${value}m`,
                }))}
              />
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[2rem] p-5">
          <div className="space-y-5">
            <div>
              <p className="mb-3 text-sm font-medium text-app-text">{t('theme')}</p>
              <SegmentedControl
                value={prefs.theme}
                onValueChange={(value) =>
                  updatePrefs({ theme: value as typeof prefs.theme })
                }
                items={[
                  { value: 'system', label: 'System' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ]}
              />
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-app-text">{t('locale')}</span>
              <select
                value={prefs.locale}
                onChange={(event) =>
                  updatePrefs({ locale: event.target.value as (typeof LOCALE_OPTIONS)[number]['value'] })
                }
                className="rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text"
              >
                {LOCALE_OPTIONS.map((locale) => (
                  <option key={locale.value} value={locale.value}>
                    {locale.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center justify-between rounded-[1.4rem] border border-app-panel-border bg-app-surface px-4 py-3">
              <div>
                <p className="font-medium text-app-text">{t('keepScreenOn')}</p>
                <p className="text-sm text-app-text-muted">
                  Uses the Wake Lock API when the browser supports it.
                </p>
              </div>
              <Switch.Root
                checked={prefs.keepScreenOn}
                onCheckedChange={(checked) => updatePrefs({ keepScreenOn: checked })}
                className="relative h-7 w-12 rounded-full bg-app-panel-border transition data-[state=checked]:bg-app-accent"
              >
                <Switch.Thumb className="block size-5 translate-x-1 rounded-full bg-white transition will-change-transform data-[state=checked]:translate-x-6" />
              </Switch.Root>
            </div>

            <div className="rounded-[1.4rem] border border-app-panel-border bg-app-surface px-4 py-3">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-app-text">{t('dailyGoal')}</p>
                  <p className="text-sm text-app-text-muted">
                    Used later for report progress and streak coaching.
                  </p>
                </div>
                <p className="display-copy text-2xl font-semibold text-app-text">
                  {prefs.dailyGoalHours}h
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updatePrefs({ dailyGoalHours: Math.max(1, prefs.dailyGoalHours - 1) })}
                  className="rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
                >
                  -1 hour
                </button>
                <button
                  type="button"
                  onClick={() => updatePrefs({ dailyGoalHours: Math.min(16, prefs.dailyGoalHours + 1) })}
                  className="rounded-2xl bg-app-accent px-4 py-3 font-medium text-white"
                >
                  +1 hour
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </section>
  )
}
