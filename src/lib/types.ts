export type Priority = 'high' | 'medium' | 'low'
export type ThemePreference = 'light' | 'dark' | 'system'
export type LocaleCode = 'en' | 'es' | 'hi'
export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'
export type TimerStatus = 'idle' | 'running' | 'paused'

export interface TaskSubtask {
  id: string
  label: string
  isCompleted: boolean
}

export interface TaskRecord {
  id: string
  title: string
  description: string
  category: string
  color: string
  icon: string
  tags: string[]
  subtasks: TaskSubtask[]
  priority: Priority
  isRecurring: boolean
  recurringDays: string[]
  isCompleted: boolean
  createdAt: string
  completedAt?: string
}

export interface SessionRecord {
  id: string
  taskId?: string
  mode: TimerMode
  durationSec: number
  startedAt: string
  completedAt?: string
  isCompleted: boolean
}

export interface UserPrefs {
  focusPreset: number
  shortBreakPreset: number
  longBreakPreset: number
  theme: ThemePreference
  locale: LocaleCode
  dailyGoalHours: number
  keepScreenOn: boolean
  onboarded: boolean
}

export interface TimerSnapshot {
  mode: TimerMode
  startedAt?: string
  durationSec: number
  remainingSec: number
  status: TimerStatus
  cycleCount: number
  taskId?: string
}

export type TimerState = TimerSnapshot

export interface TaskDraft {
  title: string
  description: string
  category: string
  color: string
  icon: string
  tags: string[]
  subtasks: TaskSubtask[]
  priority: Priority
  isRecurring: boolean
  recurringDays: string[]
}

export interface TaskRepository {
  listAll(): Promise<TaskRecord[]>
  get(id: string): Promise<TaskRecord | undefined>
  create(input: TaskDraft): Promise<TaskRecord>
  update(id: string, patch: Partial<TaskRecord>): Promise<TaskRecord>
  delete(id: string): Promise<void>
  setCompleted(id: string, completed: boolean): Promise<void>
  countActive(): Promise<number>
}

export interface SessionRepository {
  createCompleted(input: Omit<SessionRecord, 'id' | 'isCompleted'>): Promise<SessionRecord>
  listCompletedSince(sinceIso: string): Promise<SessionRecord[]>
  listAllCompleted(): Promise<SessionRecord[]>
}

export interface PrefsStore {
  get(): UserPrefs
  patch(patch: Partial<UserPrefs>): UserPrefs
  set(next: UserPrefs): UserPrefs
  subscribe(listener: () => void): () => void
}
