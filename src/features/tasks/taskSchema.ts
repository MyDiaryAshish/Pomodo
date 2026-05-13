import { z } from 'zod'
import { FREE_ACTIVE_TASK_LIMIT, TASK_COLORS, TASK_ICONS } from '../../lib/constants'
import type { TaskRecord } from '../../lib/types'

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'A task title keeps the plan concrete.'),
  description: z.string().trim(),
  category: z.string().trim(),
  color: z.string(),
  icon: z.string(),
  tags: z.array(z.string()),
  subtasks: z.array(
    z.object({
      id: z.string(),
      label: z.string().trim().min(1),
      isCompleted: z.boolean(),
    }),
  ),
  priority: z.enum(['high', 'medium', 'low']),
  isRecurring: z.boolean(),
  recurringDays: z.array(z.string()),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>

export function getTaskFormValues(task?: TaskRecord): TaskFormValues {
  if (!task) {
    return {
      title: '',
      description: '',
      category: '',
      color: TASK_COLORS[0],
      icon: TASK_ICONS[0],
      tags: [],
      subtasks: [],
      priority: 'medium',
      isRecurring: false,
      recurringDays: [],
    }
  }

  return {
    title: task.title,
    description: task.description,
    category: task.category,
    color: task.color,
    icon: task.icon,
    tags: task.tags,
    subtasks: task.subtasks,
    priority: task.priority,
    isRecurring: task.isRecurring,
    recurringDays: task.recurringDays,
  }
}

export function shouldGateActiveTask(activeCount: number, isCreating: boolean) {
  return isCreating && activeCount >= FREE_ACTIVE_TASK_LIMIT
}
