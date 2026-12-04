import { Button, Card, HabitCard } from '@habit-tracker/ui'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useHabits } from '../context/HabitsContext'

import type { FormEvent } from 'react'

export function HabitsPage() {
  const { habits, addHabit, toggleHabit, removeHabit } = useHabits()
  const [name, setName] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.trim()

    if (addHabit(trimmed)) {
      setName('')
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Мои привычки</h1>
          <p className="page-subtitle">Управление списком и ежедневными отметками</p>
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
            <input
              type="text"
              className="habit-input"
              aria-label="Название привычки"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Название привычки"
              autoFocus
            />
            <div className="habit-form-actions">
              <Button type="submit" variant="primary" disabled={!name.trim()}>
                Создать
              </Button>
            </div>
          </form>
        </Card>
      )}

      {habits.length === 0 ? (
        <div className="placeholder habits-grid-spaced">
          Список пуст. Создайте первую привычку.
        </div>
      ) : (
        <div className={isFormOpen ? 'habits-grid habits-grid-spaced' : 'habits-grid'}>
          {habits.map((habit) => (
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
