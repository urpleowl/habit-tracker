import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  createHabitId,
  getTodayDateKey,
  loadHabits,
  parseImportedHabits,
  saveHabits
} from '../storage/habitsStorage'

import type { Habit, HabitCategory } from '@habit-tracker/ui'
import type { ReactNode } from 'react'

interface HabitsContextValue {
  habits: Habit[]
  toggleHabit: (id: string) => void
  addHabit: (name: string, category?: HabitCategory) => boolean
  removeHabit: (id: string) => void
  getHabitById: (id: string) => Habit | undefined
  importHabits: (rawJson: string) => { ok: boolean; count: number }
}

const HabitsContext = createContext<HabitsContextValue | null>(null)

interface HabitsProviderProps {
  children: ReactNode
}

export function HabitsProvider({ children }: HabitsProviderProps) {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits())

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  const toggleHabit = useCallback((id: string) => {
    const todayKey = getTodayDateKey()

    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) {
          return habit
        }

        const completedToday = !habit.completedToday
        const existingDates = habit.completedDates ?? []
        const completedDates = completedToday
          ? (existingDates.includes(todayKey)
            ? existingDates
            : [...existingDates, todayKey])
          : existingDates.filter((date) => date !== todayKey)

        return {
          ...habit,
          completedToday,
          completedDates,
          streak: completedToday
            ? habit.streak + 1
            : Math.max(0, habit.streak - 1),
          progress: completedToday
            ? Math.min(100, habit.progress + 10)
            : Math.max(0, habit.progress - 10)
        }
      })
    )
  }, [])

  const addHabit = useCallback((name: string, category?: HabitCategory): boolean => {
    const trimmed = name.trim()

    if (!trimmed) {
      return false
    }

    const newHabit: Habit = {
      id: createHabitId(),
      name: trimmed,
      completedToday: false,
      streak: 0,
      progress: 0,
      completedDates: [],
      ...(category ? { category } : {})
    }

    setHabits((prev) => [...prev, newHabit])

    return true
  }, [])

  const removeHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id))
  }, [])

  const getHabitById = useCallback(
    (id: string) => habits.find((habit) => habit.id === id),
    [habits]
  )

  const importHabits = useCallback((rawJson: string): { ok: boolean; count: number } => {
    const parsed = parseImportedHabits(rawJson)

    if (!parsed) {
      return { ok: false, count: 0 }
    }

    setHabits(parsed)

    return { ok: true, count: parsed.length }
  }, [])

  const value = useMemo(
    () => ({
      habits,
      toggleHabit,
      addHabit,
      removeHabit,
      getHabitById,
      importHabits
    }),
    [habits, toggleHabit, addHabit, removeHabit, getHabitById, importHabits]
  )

  return (
    <HabitsContext.Provider value={value}>
      {children}
    </HabitsContext.Provider>
  )
}

export function useHabits(): HabitsContextValue {
  const context = useContext(HabitsContext)

  if (!context) {
    throw new Error('useHabits must be used within HabitsProvider')
  }

  return context
}
