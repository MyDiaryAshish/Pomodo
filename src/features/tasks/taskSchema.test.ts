import { describe, expect, it } from 'vitest'
import { FREE_ACTIVE_TASK_LIMIT } from '../../lib/constants'
import { shouldGateActiveTask, taskFormSchema } from './taskSchema'

describe('task schema and gating', () => {
  it('requires a non-empty title', () => {
    const parsed = taskFormSchema.safeParse({
      title: '   ',
      description: '',
      category: '',
      color: '#f04d37',
      icon: '💻',
      tags: [],
      subtasks: [],
      priority: 'medium',
      isRecurring: false,
      recurringDays: [],
    })

    expect(parsed.success).toBe(false)
  })

  it('gates the sixth active task creation attempt', () => {
    expect(shouldGateActiveTask(FREE_ACTIVE_TASK_LIMIT, true)).toBe(true)
    expect(shouldGateActiveTask(FREE_ACTIVE_TASK_LIMIT - 1, true)).toBe(false)
    expect(shouldGateActiveTask(FREE_ACTIVE_TASK_LIMIT, false)).toBe(false)
  })
})
