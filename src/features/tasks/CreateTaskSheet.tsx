import * as Dialog from '@radix-ui/react-dialog'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { PRIORITY_META, RECURRING_DAYS, TASK_COLORS, TASK_ICONS, TASK_TEMPLATES } from '../../lib/constants'
import { useI18n } from '../../lib/locale'
import { cn, uid } from '../../lib/utils'
import type { TaskRecord } from '../../lib/types'
import { getTaskFormValues, taskFormSchema, type TaskFormValues } from './taskSchema'

interface CreateTaskSheetProps {
  open: boolean
  task?: TaskRecord
  onOpenChange(next: boolean): void
  onSubmit(values: TaskFormValues): Promise<boolean | void>
}

export function CreateTaskSheet({
  open,
  task,
  onOpenChange,
  onSubmit,
}: CreateTaskSheetProps) {
  const { t } = useI18n()
  const [tagInput, setTagInput] = useState('')
  const [subtaskInput, setSubtaskInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: getTaskFormValues(task),
  })

  const tags = useWatch({ control: form.control, name: 'tags' }) ?? []
  const subtasks = useWatch({ control: form.control, name: 'subtasks' }) ?? []
  const isRecurring = useWatch({ control: form.control, name: 'isRecurring' }) ?? false
  const recurringDays = useWatch({ control: form.control, name: 'recurringDays' }) ?? []
  const selectedPriority = useWatch({ control: form.control, name: 'priority' })
  const selectedColor = useWatch({ control: form.control, name: 'color' })
  const selectedIcon = useWatch({ control: form.control, name: 'icon' })

  const addTag = () => {
    const clean = tagInput.trim()
    if (!clean) return

    form.setValue('tags', [...new Set([...tags, clean])], { shouldValidate: true })
    setTagInput('')
  }

  const addSubtask = () => {
    const clean = subtaskInput.trim()
    if (!clean) return

    form.setValue(
      'subtasks',
      [...subtasks, { id: uid(), label: clean, isCompleted: false }],
      { shouldValidate: true },
    )
    setSubtaskInput('')
  }

  const handleSave = form.handleSubmit(async (values) => {
    setIsSaving(true)
    try {
      const result = await onSubmit({
        ...values,
        category: values.category || 'General',
        recurringDays: values.isRecurring ? values.recurringDays : [],
      })
      if (result !== false) {
        onOpenChange(false)
      }
    } finally {
      setIsSaving(false)
    }
  })

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
        <Dialog.Content className="glass-panel fixed inset-x-3 bottom-3 z-50 max-h-[92vh] overflow-hidden rounded-[2rem] md:left-1/2 md:right-auto md:w-[42rem] md:-translate-x-1/2">
          <div className="scrollbar-hidden max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-app-panel-border/70 bg-app-panel/95 px-5 py-4 backdrop-blur-xl">
              <div>
                <Dialog.Title className="display-copy text-2xl font-semibold text-app-text">
                  {task ? t('editTask') : t('newTask')}
                </Dialog.Title>
                <Dialog.Description className="text-sm text-app-text-muted">
                  Build a small, vivid plan you can actually execute today.
                </Dialog.Description>
              </div>
              <Dialog.Close className="flex size-10 items-center justify-center rounded-full border border-app-panel-border text-lg text-app-text-soft">
                ×
              </Dialog.Close>
            </div>

            <form className="space-y-6 px-5 py-5" onSubmit={handleSave}>
              <section>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-app-text-muted">
                  Quick templates
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {TASK_TEMPLATES.map((template) => (
                    <button
                      key={template.label}
                      type="button"
                      className="rounded-full border border-app-panel-border bg-app-surface px-3 py-2 text-sm font-medium text-app-text"
                      onClick={() => {
                        form.setValue('title', template.title)
                        form.setValue('icon', template.icon)
                        form.setValue('color', template.color)
                        form.setValue('category', template.category)
                      }}
                    >
                      {template.icon} {template.label}
                    </button>
                  ))}
                </div>
              </section>

              <div className="grid gap-4">
                <label className="grid gap-2">
                  <span className="text-sm font-medium text-app-text">Title</span>
                  <input
                    autoFocus
                    className="rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text outline-none ring-0"
                    {...form.register('title')}
                    placeholder="What deserves your next block?"
                  />
                  {form.formState.errors.title ? (
                    <span className="text-sm text-red-500">{form.formState.errors.title.message}</span>
                  ) : null}
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-medium text-app-text">Description</span>
                  <textarea
                    rows={3}
                    className="rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text outline-none ring-0"
                    {...form.register('description')}
                    placeholder="Add context, constraints, or a definition of done."
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-medium text-app-text">Category</span>
                  <input
                    className="rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text outline-none ring-0"
                    {...form.register('category')}
                    placeholder="Work, Study, Review..."
                  />
                </label>
              </div>

              <section className="grid gap-3">
                <p className="text-sm font-medium text-app-text">Appearance</p>
                <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                  <div className="grid grid-cols-6 gap-2">
                    {TASK_ICONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        className={cn(
                          'flex aspect-square items-center justify-center rounded-2xl border text-xl transition',
                          selectedIcon === icon
                            ? 'border-app-accent bg-app-accent-soft'
                            : 'border-app-panel-border bg-app-surface',
                        )}
                        onClick={() => form.setValue('icon', icon)}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-start gap-2">
                    {TASK_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`Select ${color}`}
                        className={cn(
                          'size-9 rounded-full border-2 transition',
                          selectedColor === color ? 'border-app-text scale-105' : 'border-transparent',
                        )}
                        style={{ backgroundColor: color }}
                        onClick={() => form.setValue('color', color)}
                      />
                    ))}
                  </div>
                </div>
              </section>

              <section className="grid gap-3">
                <p className="text-sm font-medium text-app-text">Priority</p>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(PRIORITY_META).map(([value, meta]) => (
                    <button
                      key={value}
                      type="button"
                      className={cn(
                        'rounded-2xl border px-4 py-3 text-sm font-medium transition',
                        selectedPriority === value
                          ? 'border-app-accent bg-app-accent text-white'
                          : 'border-app-panel-border bg-app-surface text-app-text',
                      )}
                      onClick={() => form.setValue('priority', value as TaskFormValues['priority'])}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="grid gap-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-app-text">Tags</p>
                  <div className="text-xs text-app-text-muted">Optional signal chips</div>
                </div>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    className="flex-1 rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text outline-none ring-0"
                    placeholder="Add a tag"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addTag()
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="rounded-2xl bg-app-accent px-4 py-3 text-sm font-medium text-white"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="rounded-full bg-app-accent-soft px-3 py-1.5 text-sm font-medium text-app-accent"
                      onClick={() =>
                        form.setValue(
                          'tags',
                          tags.filter((item) => item !== tag),
                        )
                      }
                    >
                      #{tag} ×
                    </button>
                  ))}
                </div>
              </section>

              <section className="grid gap-3">
                <p className="text-sm font-medium text-app-text">Subtasks</p>
                <div className="flex gap-2">
                  <input
                    value={subtaskInput}
                    onChange={(event) => setSubtaskInput(event.target.value)}
                    className="flex-1 rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-app-text outline-none ring-0"
                    placeholder="Add a smaller step"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addSubtask()
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addSubtask}
                    className="rounded-2xl border border-app-panel-border px-4 py-3 text-sm font-medium text-app-text"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {subtasks.map((subtask) => (
                    <div
                      key={subtask.id}
                      className="flex items-center justify-between rounded-2xl border border-app-panel-border bg-app-surface px-4 py-3 text-sm text-app-text"
                    >
                      <span>{subtask.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue(
                            'subtasks',
                            subtasks.filter((item) => item.id !== subtask.id),
                          )
                        }
                        className="text-app-text-muted"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid gap-3">
                <label className="flex items-center justify-between rounded-[1.5rem] border border-app-panel-border bg-app-surface px-4 py-3">
                  <div>
                    <p className="font-medium text-app-text">Recurring task</p>
                    <p className="text-sm text-app-text-muted">Reveal a weekday rhythm when enabled.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(event) => form.setValue('isRecurring', event.target.checked)}
                    className="size-5 accent-[var(--accent)]"
                  />
                </label>

                {isRecurring ? (
                  <div className="flex flex-wrap gap-2">
                    {RECURRING_DAYS.map((day) => {
                      const active = recurringDays.includes(day)
                      return (
                        <button
                          key={day}
                          type="button"
                          className={cn(
                            'rounded-full border px-3 py-2 text-sm font-medium transition',
                            active
                              ? 'border-app-accent bg-app-accent text-white'
                              : 'border-app-panel-border bg-app-surface text-app-text',
                          )}
                          onClick={() =>
                            form.setValue(
                              'recurringDays',
                              active
                                ? recurringDays.filter((item) => item !== day)
                                : [...recurringDays, day],
                            )
                          }
                        >
                          {day}
                        </button>
                      )
                    })}
                  </div>
                ) : null}
              </section>

              <div className="flex gap-3 pb-1">
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="flex-1 rounded-2xl border border-app-panel-border px-4 py-3 font-medium text-app-text"
                >
                  {t('close')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 rounded-2xl bg-app-accent px-4 py-3 font-medium text-white disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : t('saveTask')}
                </button>
              </div>
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
