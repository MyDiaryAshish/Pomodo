import * as Dialog from '@radix-ui/react-dialog'
import { useI18n } from '../lib/locale'

interface ProUpsellDialogProps {
  open: boolean
  onOpenChange(next: boolean): void
}

export function ProUpsellDialog({ open, onOpenChange }: ProUpsellDialogProps) {
  const { t } = useI18n()

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="glass-panel fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] p-6">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-app-accent-soft text-3xl text-app-accent">
            ✨
          </div>
          <Dialog.Title className="display-copy mb-2 text-2xl font-semibold text-app-text">
            {t('proGateTitle')}
          </Dialog.Title>
          <Dialog.Description className="mb-6 text-sm leading-6 text-app-text-soft">
            {t('proGateBody')}
          </Dialog.Description>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
            >
              {t('close')}
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-2xl bg-app-accent px-4 py-3 font-medium text-white"
            >
              Keep it lean
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
