import { db } from './db'
import { uid } from './utils'
import type { SessionRecord, SessionRepository, TaskRecord, TaskRepository } from './types'

export const taskRepository: TaskRepository = {
  async listAll() {
    return db.tasks.orderBy('createdAt').reverse().toArray()
  },
  async get(id) {
    return db.tasks.get(id)
  },
  async create(input) {
    const createdAt = new Date().toISOString()
    const task: TaskRecord = {
      id: uid(),
      title: input.title,
      description: input.description,
      category: input.category,
      color: input.color,
      icon: input.icon,
      tags: input.tags,
      subtasks: input.subtasks,
      priority: input.priority,
      isRecurring: input.isRecurring,
      recurringDays: input.recurringDays,
      isCompleted: false,
      createdAt,
    }

    await db.tasks.add(task)
    return task
  },
  async update(id, patch) {
    const current = await db.tasks.get(id)
    if (!current) {
      throw new Error('Task not found')
    }

    const next = {
      ...current,
      ...patch,
    }

    await db.tasks.put(next)
    return next
  },
  async delete(id) {
    await db.tasks.delete(id)
  },
  async setCompleted(id, completed) {
    const current = await db.tasks.get(id)
    if (!current) {
      return
    }

    await db.tasks.put({
      ...current,
      isCompleted: completed,
      completedAt: completed ? new Date().toISOString() : undefined,
    })
  },
  async countActive() {
    return db.tasks.filter((task) => !task.isCompleted).count()
  },
}

export const sessionRepository: SessionRepository = {
  async createCompleted(input) {
    const session: SessionRecord = {
      id: uid(),
      isCompleted: true,
      ...input,
    }

    await db.sessions.add(session)
    return session
  },
  async listCompletedSince(sinceIso) {
    return db.sessions
      .filter((session) => session.isCompleted && session.startedAt >= sinceIso)
      .toArray()
  },
  async listAllCompleted() {
    return db.sessions.filter((session) => session.isCompleted).toArray()
  },
}
