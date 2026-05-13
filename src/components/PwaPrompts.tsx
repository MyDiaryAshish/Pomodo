import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useI18n } from '../lib/locale'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PwaPrompts() {
  const { t } = useI18n()
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const show = Boolean(installPrompt) || offlineReady || needRefresh

  if (!show) {
    return null
  }

  return (
    <div className="fixed inset-x-4 bottom-24 z-50 flex justify-center md:bottom-6">
      <div className="glass-panel w-full max-w-md rounded-[1.5rem] p-4">
        {needRefresh ? (
          <>
            <p className="mb-1 font-semibold text-app-text">Update ready</p>
            <p className="mb-4 text-sm text-app-text-soft">
              A fresher offline shell is available. Refresh now to use the latest build.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setNeedRefresh(false)}
                className="flex-1 rounded-2xl border border-app-panel-border px-4 py-2.5 text-sm font-medium text-app-text"
              >
                {t('dismiss')}
              </button>
              <button
                type="button"
                onClick={() => updateServiceWorker(true)}
                className="flex-1 rounded-2xl bg-app-accent px-4 py-2.5 text-sm font-medium text-white"
              >
                Refresh
              </button>
            </div>
          </>
        ) : installPrompt ? (
          <>
            <p className="mb-1 font-semibold text-app-text">{t('install')}</p>
            <p className="mb-4 text-sm text-app-text-soft">{t('installBody')}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setInstallPrompt(null)}
                className="flex-1 rounded-2xl border border-app-panel-border px-4 py-2.5 text-sm font-medium text-app-text"
              >
                {t('dismiss')}
              </button>
              <button
                type="button"
                onClick={() => void install()}
                className="flex-1 rounded-2xl bg-app-accent px-4 py-2.5 text-sm font-medium text-white"
              >
                {t('install')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mb-1 font-semibold text-app-text">{t('offlineReady')}</p>
            <p className="mb-4 text-sm text-app-text-soft">{t('offlineReadyBody')}</p>
            <button
              type="button"
              onClick={() => setOfflineReady(false)}
              className="w-full rounded-2xl bg-app-accent px-4 py-2.5 text-sm font-medium text-white"
            >
              {t('dismiss')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
