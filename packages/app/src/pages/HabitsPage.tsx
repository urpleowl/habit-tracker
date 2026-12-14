import { Button, Card, HABIT_CATEGORY_LABELS, HabitCard } from '@habit-tracker/ui'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { useHabits } from '../context/HabitsContext'

import type { HabitCategory } from '@habit-tracker/ui'
import type { FormEvent } from 'react'

type StatusFilter = 'all' | 'done' | 'pending'
type CategoryFilter = 'all' | HabitCategory

const CATEGORY_OPTIONS = Object.entries(HABIT_CATEGORY_LABELS) as [HabitCategory, string][]

export function HabitsPage() {
  const { habits, addHabit, toggleHabit, removeHabit } = useHabits()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<HabitCategory>('health')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const filteredHabits = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return habits.filter((habit) => {
      if (normalizedQuery && !habit.name.toLowerCase().includes(normalizedQuery)) {
        return false
      }

      if (statusFilter === 'done' && !habit.completedToday) {
        return false
      }

      if (statusFilter === 'pending' && habit.completedToday) {
        return false
      }

      if (categoryFilter !== 'all' && habit.category !== categoryFilter) {
        return false
      }

      return true
    })
  }, [habits, searchQuery, statusFilter, categoryFilter])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.trim()

    if (addHabit(trimmed, category)) {
      setName('')
      setCategory('health')
      setIsFormOpen(false)
      setStatusMessage(`Привычка «${trimmed}» добавлена`)
    }
  }

  const handleToggle = (id: string) => {
    const target = habits.find((habit) => habit.id === id)

    toggleHabit(id)

    if (target) {
      setStatusMessage(
        target.completedToday
          ? `Отметка с привычки «${target.name}» снята`
          : `Привычка «${target.name}» отмечена как выполненная за сегодня`
      )
    }
  }

  const handleRemove = (id: string) => {
    const target = habits.find((habit) => habit.id === id)

    removeHabit(id)

    if (target) {
      setStatusMessage(`Привычка «${target.name}» удалена`)
    }
  }

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'all' || categoryFilter !== 'all'

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Мои привычки</h1>
          <p className="page-subtitle">Управление списком, категориями и ежедневными отметками</p>
        </div>
        <Button
          variant="primary"
          onClick={() => setIsFormOpen((prev) => !prev)}
        >
          {isFormOpen ? 'Отмена' : '+ Добавить'}
        </Button>
      </div>

      {statusMessage && (
        <div className="status-banner" role="status">
          {statusMessage}
        </div>
      )}

      {isFormOpen && (
        <Card title="Новая привычка">
          <form className="habit-form" onSubmit={handleSubmit}>
            <div className="habit-form-row">
              <input
                type="text"
                className="habit-input"
                aria-label="Название привычки"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название привычки"
                autoFocus
              />
              <select
                className="habit-select"
                aria-label="Категория привычки"
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
              >
                {CATEGORY_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="habit-form-actions">
              <Button type="submit" variant="primary" disabled={!name.trim()}>
                Создать
              </Button>
            </div>
          </form>
        </Card>
      )}

      {habits.length > 0 && (
        <div className="filter-bar">
          <input
            type="search"
            className="habit-input filter-search"
            aria-label="Поиск привычек"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по названию..."
          />

          <select
            className="habit-select"
            aria-label="Фильтр по категории"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
          >
            <option value="all">Все категории</option>
            {CATEGORY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          <div className="filter-pills" role="group" aria-label="Фильтр по статусу">
            <button
              type="button"
              className={statusFilter === 'all' ? 'filter-pill filter-pill-active' : 'filter-pill'}
              onClick={() => setStatusFilter('all')}
            >
              Все
            </button>
            <button
              type="button"
              className={statusFilter === 'done' ? 'filter-pill filter-pill-active' : 'filter-pill'}
              onClick={() => setStatusFilter('done')}
            >
              Выполнено
            </button>
            <button
              type="button"
              className={statusFilter === 'pending' ? 'filter-pill filter-pill-active' : 'filter-pill'}
              onClick={() => setStatusFilter('pending')}
            >
              Осталось
            </button>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="placeholder habits-grid-spaced">
          Список пуст. Создайте первую привычку.
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="placeholder habits-grid-spaced">
          <p>По выбранным фильтрам привычки не найдены.</p>
          {hasActiveFilters && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('all')
                setCategoryFilter('all')
              }}
            >
              Сбросить фильтры
            </Button>
          )}
        </div>
      ) : (
        <div className="habits-grid habits-grid-spaced">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={handleToggle}
              extraActions={(
                <>
                  <Link to={`/habits/${habit.id}`}>
                    <Button variant="secondary">Подробнее</Button>
                  </Link>
                  <Button
                    variant="danger"
                    onClick={() => handleRemove(habit.id)}
                  >
                    Удалить
                  </Button>
                </>
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
