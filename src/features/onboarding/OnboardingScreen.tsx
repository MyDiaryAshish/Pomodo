import { useMemo, useState } from 'react'
import { useI18n } from '../../lib/locale'

interface OnboardingScreenProps {
  onFinish(): void
}

const visuals = ['🦉', '🎯', '🌿']

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const { t } = useI18n()
  const [step, setStep] = useState(0)

  const slides = useMemo(
    () => [
      {
        eyebrow: 'Zero signup',
        title: t('onboardingTitle'),
        body: t('onboardingBody'),
        note: 'Your momentum should start in seconds, not after a funnel.',
      },
      {
        eyebrow: 'A sharper loop',
        title: 'Tasks and time stay in one orbit',
        body: 'Pick a task, launch a block, and let the timer advance without making you manage the ceremony.',
        note: 'The planner stays intentionally constrained so the day never turns into a dump of obligations.',
      },
      {
        eyebrow: 'Built to stay',
        title: 'Install it, run it offline, keep the streak visible',
        body: 'Pomodo behaves like a calm, native-feeling workspace while keeping every record local-first.',
        note: 'When you are ready, reports and deeper analytics can layer in on the same foundation.',
      },
    ],
    [t],
  )

  const current = slides[step]
  const isLast = step === slides.length - 1

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-6 md:px-6">
      <section className="glass-panel grid w-full gap-8 rounded-[2.4rem] p-6 md:grid-cols-[1.1fr_0.9fr] md:p-8">
        <div className="flex flex-col justify-between gap-8">
          <div>
            <span className="mb-4 inline-flex rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
              {current.eyebrow}
            </span>
            <h1 className="display-copy mb-4 text-5xl font-semibold leading-none text-app-text md:text-6xl">
              {current.title}
            </h1>
            <p className="max-w-xl text-base leading-8 text-app-text-soft md:text-lg">
              {current.body}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <div className="mb-3 flex gap-2">
                {slides.map((_, index) => (
                  <span
                    key={index}
                    className={`h-2 rounded-full transition-all ${index === step ? 'w-10 bg-app-accent' : 'w-2 bg-app-panel-border'}`}
                  />
                ))}
              </div>
              <p className="text-sm text-app-text-muted">{current.note}</p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onFinish}
                className="rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => (isLast ? onFinish() : setStep((value) => value + 1))}
                className="rounded-2xl bg-app-accent px-5 py-3 font-medium text-white"
              >
                {isLast ? t('getStarted') : t('continue')}
              </button>
            </div>
          </div>
        </div>

        <div className="relative flex min-h-[26rem] items-center justify-center overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top,_rgba(240,77,55,0.25),_transparent_38%),linear-gradient(180deg,rgba(255,255,255,0.6),rgba(255,255,255,0.12))] dark:bg-[radial-gradient(circle_at_top,_rgba(255,101,70,0.3),_transparent_35%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))]">
          <div className="absolute inset-5 rounded-[1.8rem] border border-white/30" />
          <div className="absolute left-6 top-6 rounded-full bg-black/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-text-muted backdrop-blur dark:bg-white/6">
            Step 0{step + 1}
          </div>
          <div className="relative flex flex-col items-center gap-5 text-center">
            <div className="flex size-36 items-center justify-center rounded-[2.4rem] bg-white/60 text-7xl shadow-2xl shadow-red-500/10 backdrop-blur-xl dark:bg-white/8">
              {visuals[step]}
            </div>
            <div className="max-w-sm rounded-[1.6rem] bg-white/55 px-5 py-4 text-left shadow-xl shadow-black/5 backdrop-blur dark:bg-white/7">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-app-accent">
                Built for rhythm
              </p>
              <p className="text-sm leading-7 text-app-text-soft">
                Mobile-first layout, local-first storage, installable shell, and a task limit that nudges focus instead of endless backlog collecting.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
