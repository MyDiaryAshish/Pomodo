import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { ProUpsellDialog } from '../../components/ProUpsellDialog'
import { SegmentedControl } from '../../components/SegmentedControl'
import { FREE_ACTIVE_TASK_LIMIT } from '../../lib/constants'
import { useI18n } from '../../lib/locale'
import { taskRepository } from '../../lib/repositories'
import { cn } from '../../lib/utils'
import type { TaskRecord } from '../../lib/types'
import { CreateTaskSheet } from './CreateTaskSheet'
import { shouldGateActiveTask, type TaskFormValues } from './taskSchema'
import { TaskCard } from './TaskCard'

type Filter = 'active' | 'completed' | 'all' | 'recurring'

export function TasksScreen() {
  const { t } = useI18n()
  const [filter, setFilter] = useState<Filter>('active')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetSeed, setSheetSeed] = useState(0)
  const [editingTask, setEditingTask] = useState<TaskRecord | undefined>()
  const [showProGate, setShowProGate] = useState(false)

  const tasks = useLiveQuery(() => taskRepository.listAll(), [], [])

  const activeCount = tasks.filter((task) => !task.isCompleted).length
  const tags = useMemo(
    () => [...new Set(tasks.flatMap((task) => task.tags))].sort((left, right) => left.localeCompare(right)),
    [tasks],
  )

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'active'
            ? !task.isCompleted
            : filter === 'completed'
              ? task.isCompleted
              : task.isRecurring

      const matchesTag = selectedTag ? task.tags.includes(selectedTag) : true
      return matchesFilter && matchesTag
    })
  }, [filter, selectedTag, tasks])

  const handleSave = async (values: TaskFormValues) => {
    const isCreating = !editingTask
    if (shouldGateActiveTask(activeCount, isCreating)) {
      setShowProGate(true)
      return false
    }

    if (editingTask) {
      await taskRepository.update(editingTask.id, values)
      setEditingTask(undefined)
      return true
    }

    await taskRepository.create(values)
    return true
  }

  const openCreate = () => {
    setEditingTask(undefined)
    setSheetSeed((value) => value + 1)
    setSheetOpen(true)
  }

  return (
    <section className="space-y-6">
      <header className="grid gap-4 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <span className="mb-3 inline-flex rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
            Daily plan
          </span>
          <h1 className="display-copy mb-2 text-4xl font-semibold text-app-text md:text-5xl">
            {t('taskTitle')}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-app-text-soft md:text-base">
            {t('taskBody')}
          </p>
        </div>

        <div className="soft-panel rounded-[1.6rem] p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-app-text-muted">Remaining today</p>
              <p className="display-copy text-3xl font-semibold text-app-text">
                {activeCount}
              </p>
            </div>
            <div className="rounded-full bg-app-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
              Free tier {activeCount}/{FREE_ACTIVE_TASK_LIMIT}
            </div>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="w-full rounded-2xl bg-app-accent px-4 py-3 font-medium text-white"
          >
            + {t('newTask')}
          </button>
        </div>
      </header>

      <div className="space-y-4">
        <SegmentedControl
          value={filter}
          onValueChange={(value) => setFilter(value as Filter)}
          items={[
            { value: 'active', label: t('active') },
            { value: 'completed', label: t('completed') },
            { value: 'all', label: t('all') },
            { value: 'recurring', label: t('recurring') },
          ]}
        />

        {tags.length > 0 ? (
          <div className="scrollbar-hidden flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={cn(
                'rounded-full border px-3 py-2 text-sm font-medium transition',
                !selectedTag
                  ? 'border-app-accent bg-app-accent text-white'
                  : 'border-app-panel-border bg-app-surface text-app-text',
              )}
            >
              All tags
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  'rounded-full border px-3 py-2 text-sm font-medium transition',
                  selectedTag === tag
                    ? 'border-app-accent bg-app-accent text-white'
                    : 'border-app-panel-border bg-app-surface text-app-text',
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={(nextTask) => {
                setEditingTask(nextTask)
                setSheetSeed((value) => value + 1)
                setSheetOpen(true)
              }}
              onDelete={(taskId) => void taskRepository.delete(taskId)}
              onToggleComplete={(task) => void taskRepository.setCompleted(task.id, !task.isCompleted)}
              onToggleSubtask={(task, subtaskId) => {
                const nextSubtasks = task.subtasks.map((subtask) =>
                  subtask.id === subtaskId
                    ? { ...subtask, isCompleted: !subtask.isCompleted }
                    : subtask,
                )

                void taskRepository.update(task.id, { subtasks: nextSubtasks })
              }}
            />
          ))
        ) : (
          <div className="soft-panel rounded-[1.8rem] p-8 text-center">
            <p className="display-copy mb-2 text-2xl font-semibold text-app-text">A clean slate feels good.</p>
            <p className="mb-5 text-sm text-app-text-soft">
              Add one focused task, not ten aspirational ones. That is the Pomodo energy.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="rounded-2xl bg-app-accent px-4 py-3 font-medium text-white"
            >
              + {t('newTask')}
            </button>
          </div>
        )}
      </div>

      <CreateTaskSheet
        key={sheetSeed}
        open={sheetOpen}
        task={editingTask}
        onOpenChange={(next) => {
          setSheetOpen(next)
          if (!next) setEditingTask(undefined)
        }}
        onSubmit={handleSave}
      />

      <ProUpsellDialog open={showProGate} onOpenChange={setShowProGate} />
    </section>
  )
}
