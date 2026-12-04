import type { Habit } from '@habit-tracker/ui'

const STORAGE_KEY = 'habit-tracker-habits'

function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getTodayDateKey(date: Date = new Date()): string {
  return formatDateKey(date)
}

export function getLastNDaysKeys(days: number, from: Date = new Date()): string[] {
  const safeDays = Math.max(0, Math.floor(days))
  const keys: string[] = []

  for (let offset = safeDays - 1; offset >= 0; offset -= 1) {
    const current = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() - offset
    )

    keys.push(formatDateKey(current))
  }

  return keys
}

export function createDefaultHabits(): Habit[] {
  const lastSevenDays = getLastNDaysKeys(7)

  return [
    {
      id: '1',
      name: 'Зарядка утром',
      completedToday: false,
      streak: 5,
      progress: 70,
      completedDates: lastSevenDays.slice(1, 6)
    },
    {
      id: '2',
      name: 'Чтение 30 минут',
      completedToday: true,
      streak: 12,
      progress: 85,
      completedDates: lastSevenDays.slice(0, 7)
    },
    {
      id: '3',
      name: 'Пить воду',
      completedToday: false,
      streak: 3,
      progress: 40,
      completedDates: lastSevenDays.slice(3, 6)
    }
  ]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function normalizeHabit(item: unknown, todayKey: string): Habit | null {
  if (!isRecord(item)) {
    return null
  }

  const { id, name, streak, progress, completedToday } = item

  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof streak !== 'number' ||
    !Number.isFinite(streak) ||
    typeof progress !== 'number' ||
    !Number.isFinite(progress) ||
    typeof completedToday !== 'boolean'
  ) {
    return null
  }

  if ('completedDates' in item && Array.isArray(item.completedDates)) {
    const validDates = item.completedDates.filter(
      (entry): entry is string => typeof entry === 'string'
    )
    const completedDates = Array.from(new Set(validDates))

    return {
      id,
      name,
      streak,
      progress,
      completedDates,
      completedToday: completedDates.includes(todayKey)
    }
  }

  const completedDates = completedToday ? [todayKey] : []

  return {
    id,
    name,
    streak,
    progress,
    completedDates,
    completedToday
  }
}

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return createDefaultHabits()
    }

    const parsed: unknown = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      return createDefaultHabits()
    }

    if (parsed.length === 0) {
      return []
    }

    const todayKey = getTodayDateKey()
    const normalized = parsed
      .map((item) => normalizeHabit(item, todayKey))
      .filter((item): item is Habit => item !== null)

    if (normalized.length === 0) {
      return createDefaultHabits()
    }

    return normalized
  } catch {
    return createDefaultHabits()
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
  } catch {
    // ignore quota / private mode errors
  }
}

export function createHabitId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
