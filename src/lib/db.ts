import Dexie, { type Table } from 'dexie'
import type { SessionRecord, TaskRecord } from './types'

class PomodoDexie extends Dexie {
  tasks!: Table<TaskRecord, string>
  sessions!: Table<SessionRecord, string>

  constructor() {
    super('pomodo')

    this.version(1).stores({
      tasks:
        'id, isCompleted, isRecurring, createdAt, completedAt, *tags, *recurringDays, [isCompleted+createdAt]',
      sessions:
        'id, taskId, mode, startedAt, completedAt, isCompleted, [isCompleted+startedAt], [mode+startedAt]',
    })
  }
}

export const db = new PomodoDexie()
