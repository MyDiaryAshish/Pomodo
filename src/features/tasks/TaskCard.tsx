import { useState } from 'react'
import { PRIORITY_META } from '../../lib/constants'
import { getTaskProgress } from '../../lib/format'
import { cn } from '../../lib/utils'
import type { TaskRecord } from '../../lib/types'

interface TaskCardProps {
  task: TaskRecord
  onEdit(task: TaskRecord): void
  onDelete(taskId: string): void
  onToggleComplete(task: TaskRecord): void
  onToggleSubtask(task: TaskRecord, subtaskId: string): void
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
  onToggleSubtask,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false)
  const progress = getTaskProgress(task)
  const priorityMeta = PRIORITY_META[task.priority]

  return (
    <article
      className="soft-panel rounded-[1.6rem] border-l-[6px] p-4"
      style={{ borderLeftColor: task.color }}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          className={cn(
            'mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs transition',
            task.isCompleted
              ? 'border-app-success bg-app-success text-white'
              : 'border-app-panel-border text-transparent',
          )}
        >
          ✓
        </button>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="text-2xl">{task.icon}</span>
                <p
                  className={cn(
                    'text-lg font-semibold text-app-text',
                    task.isCompleted && 'line-through opacity-65',
                  )}
                >
                  {task.title}
                </p>
              </div>
              <p className="text-sm text-app-text-muted">{task.category || 'General'}</p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="rounded-full border border-app-panel-border px-3 py-1 text-xs font-medium text-app-text-soft"
            >
              {expanded ? 'Hide' : 'Open'}
            </button>
          </div>

          {task.description ? (
            <p className="mb-3 text-sm leading-6 text-app-text-soft">{task.description}</p>
          ) : null}

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', priorityMeta.chip)}>
              {priorityMeta.label}
            </span>
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-app-accent-soft px-2.5 py-1 text-xs font-medium text-app-accent"
              >
                #{tag}
              </span>
            ))}
            {task.isRecurring ? (
              <span className="rounded-full bg-app-surface-strong px-2.5 py-1 text-xs font-medium text-app-text-soft">
                {task.recurringDays.join(' · ')}
              </span>
            ) : null}
          </div>

          {progress.total > 0 ? (
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between text-xs text-app-text-muted">
                <span>Subtasks</span>
                <span>
                  {progress.completed}/{progress.total}
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/40">
                <div
                  className="h-full rounded-full bg-app-accent transition"
                  style={{ width: `${progress.ratio * 100}%` }}
                />
              </div>
            </div>
          ) : null}

          {expanded ? (
            <div className="space-y-3 border-t border-app-panel-border/70 pt-3">
              {task.subtasks.length > 0 ? (
                <div className="space-y-2">
                  {task.subtasks.map((subtask) => (
                    <button
                      key={subtask.id}
                      type="button"
                      onClick={() => onToggleSubtask(task, subtask.id)}
                      className="flex w-full items-center gap-3 rounded-2xl bg-white/45 px-3 py-2 text-left text-sm text-app-text dark:bg-white/4"
                    >
                      <span
                        className={cn(
                          'flex size-5 items-center justify-center rounded-full border text-[10px]',
                          subtask.isCompleted
                            ? 'border-app-success bg-app-success text-white'
                            : 'border-app-panel-border text-transparent',
                        )}
                      >
                        ✓
                      </span>
                      <span className={cn(subtask.isCompleted && 'line-through opacity-60')}>
                        {subtask.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  className="rounded-2xl border border-app-panel-border px-4 py-2 text-sm font-medium text-app-text"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="rounded-2xl border border-red-400/30 bg-red-500/8 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-300"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}
