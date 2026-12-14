import type { ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

export interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: ButtonVariant
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
  'aria-pressed'?: boolean
  title?: string
}

export interface CardProps {
  children: ReactNode
  className?: string
  title?: string
}

export interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  className?: string
}

export type HabitCategory =
  | 'health'
  | 'study'
  | 'productivity'
  | 'mindfulness'
  | 'other'

export const HABIT_CATEGORY_LABELS: Record<HabitCategory, string> = {
  health: 'Здоровье',
  study: 'Обучение',
  productivity: 'Продуктивность',
  mindfulness: 'Осознанность',
  other: 'Другое'
}

export interface Habit {
  id: string
  name: string
  completedToday: boolean
  streak: number
  progress: number
  completedDates?: string[]
  category?: HabitCategory
}

export interface HeatmapDay {
  date: string
  count: number
  max?: number
  label?: string
}

export interface ActivityHeatmapProps {
  items: HeatmapDay[]
  title?: string
  subtitle?: string
  className?: string
  emptyMessage?: string
}

export interface HabitCardProps {
  habit: Habit
  onToggle: (id: string) => void
  extraActions?: ReactNode
}
