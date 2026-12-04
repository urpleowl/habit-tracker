import { Button, Card, HabitCard, ProgressBar } from '@habit-tracker/ui'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useHabits } from '../context/HabitsContext'

function formatTodayLabel(): string {
  return new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date())
}

export function HomePage() {
  const { habits, toggleHabit } = useHabits()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const completedCount = habits.filter((h) => h.completedToday).length
  const overallProgress = habits.length > 0
    ? Math.round((completedCount / habits.length) * 100)
    : 0
  const allCompleted = habits.length > 0 && completedCount === habits.length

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

  return (
    <div>
      <div className="page-intro">
        <h1 className="page-title">Сегодня</h1>
        <p className="page-subtitle">{formatTodayLabel()}</p>
      </div>

      {statusMessage && (
        <div className="status-banner" role="status">
          {statusMessage}
        </div>
      )}

      <Card title="Общий прогресс дня">
        <ProgressBar value={overallProgress} label="Выполнено привычек" />
        <p className="summary-note">
          {completedCount} из {habits.length} привычек выполнено
        </p>
        {allCompleted && (
          <p className="celebration-text">
            Отлично! Все привычки на сегодня выполнены!
          </p>
        )}
      </Card>

      <h2 className="section-heading">
        Привычки на сегодня
      </h2>

      {habits.length === 0 ? (
        <div className="placeholder">
          Пока нет привычек. Добавьте первую на странице «Привычки».
        </div>
      ) : (
        <div className="habits-grid">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={handleToggle}
              extraActions={(
                <Link to={`/habits/${habit.id}`}>
                  <Button variant="secondary">Подробнее</Button>
                </Link>
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
