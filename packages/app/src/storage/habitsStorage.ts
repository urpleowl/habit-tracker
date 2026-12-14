import type { Habit, HabitCategory } from '@habit-tracker/ui'

const STORAGE_KEY = 'habit-tracker-habits'

const VALID_CATEGORIES = new Set<HabitCategory>([
  'health',
  'study',
  'productivity',
  'mindfulness',
  'other'
])

function isHabitCategory(value: unknown): value is HabitCategory {
  return typeof value === 'string' && VALID_CATEGORIES.has(value as HabitCategory)
}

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
  const last28Days = getLastNDaysKeys(28)
  const lastSevenDays = last28Days.slice(-7)
  const earlier21Days = last28Days.slice(0, 21)

  return [
    {
      id: '1',
      name: 'Зарядка утром',
      category: 'health',
      completedToday: false,
      streak: 5,
      progress: 70,
      completedDates: [
        ...earlier21Days.filter((_, idx) => idx % 3 !== 0),
        ...lastSevenDays.slice(1, 6)
      ]
    },
    {
      id: '2',
      name: 'Чтение 30 минут',
      category: 'study',
      completedToday: true,
      streak: 12,
      progress: 85,
      completedDates: [
        ...earlier21Days.filter((_, idx) => idx % 4 !== 1),
        ...lastSevenDays.slice(0, 7)
      ]
    },
    {
      id: '3',
      name: 'Пить воду',
      category: 'health',
      completedToday: false,
      streak: 3,
      progress: 40,
      completedDates: [
        ...earlier21Days.filter((_, idx) => idx % 2 === 0),
        ...lastSevenDays.slice(3, 6)
      ]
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

  const category = isHabitCategory(item.category) ? item.category : undefined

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
      completedToday: completedDates.includes(todayKey),
      ...(category ? { category } : {})
    }
  }

  const completedDates = completedToday ? [todayKey] : []

  return {
    id,
    name,
    streak,
    progress,
    completedDates,
    completedToday,
    ...(category ? { category } : {})
  }
}

export function exportHabitsToJson(habits: Habit[]): string {
  return JSON.stringify(habits, null, 2)
}

export function parseImportedHabits(rawJson: string): Habit[] | null {
  try {
    const parsed: unknown = JSON.parse(rawJson)

    if (!Array.isArray(parsed)) {
      return null
    }

    const todayKey = getTodayDateKey()
    const normalized = parsed
      .map((item) => normalizeHabit(item, todayKey))
      .filter((item): item is Habit => item !== null)

    if (parsed.length > 0 && normalized.length === 0) {
      return null
    }

    return normalized
  } catch {
    return null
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
