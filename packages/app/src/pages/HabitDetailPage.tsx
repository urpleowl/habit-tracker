import { ActivityHeatmap, Button, Card, HABIT_CATEGORY_LABELS, ProgressBar } from '@habit-tracker/ui'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useHabits } from '../context/HabitsContext'
import { getLastNDaysKeys, getTodayDateKey } from '../storage/habitsStorage'

function formatShortDate(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split('-')
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr))

  return new Intl.DateTimeFormat('ru-RU', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit'
  }).format(date)
}

export function HabitDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getHabitById, toggleHabit, removeHabit } = useHabits()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const habit = id ? getHabitById(id) : undefined

  if (!habit) {
    return (
      <div>
        <Link to="/habits" className="back-link">
          ← Назад к списку
        </Link>
        <div className="placeholder">
          Привычка не найдена
        </div>
      </div>
    )
  }

  const todayKey = getTodayDateKey()
  const lastSevenDays = getLastNDaysKeys(7)
  const last28Days = getLastNDaysKeys(28)
  const completedDates = habit.completedDates ?? []

  const heatmapItems = last28Days.map((dateKey) => {
    const isToday = dateKey === todayKey
    const isDone = isToday
      ? habit.completedToday
      : completedDates.includes(dateKey)

    return {
      date: dateKey,
      count: isDone ? 1 : 0,
      max: 1,
      label: `${formatShortDate(dateKey)}: ${isDone ? 'выполнено' : 'пропущено'}`
    }
  })

  const completedLast28 = heatmapItems.filter((item) => item.count > 0).length

  const handleToggle = () => {
    toggleHabit(habit.id)
    setStatusMessage(
      habit.completedToday
        ? `Отметка с привычки «${habit.name}» снята`
        : `Привычка «${habit.name}» отмечена как выполненная за сегодня`
    )
  }

  const handleRemove = () => {
    removeHabit(habit.id)
    navigate('/habits')
  }

  return (
    <div>
      <Link to="/habits" className="back-link">
        ← Назад к списку
      </Link>

      <div className="page-intro">
        <h1 className="page-title">{habit.name}</h1>
      </div>

      {statusMessage && (
        <div className="status-banner" role="status">
          {statusMessage}
        </div>
      )}

      <Card title="Детали привычки">
        <div className="detail-meta">
          {habit.category && (
            <span className="detail-pill">
              Категория: <strong>{HABIT_CATEGORY_LABELS[habit.category]}</strong>
            </span>
          )}
          <span className="detail-pill">
            Серия: <strong>{habit.streak} дн.</strong>
          </span>
          <span className={habit.completedToday ? 'detail-pill detail-pill-done' : 'detail-pill'}>
            Сегодня: {habit.completedToday ? 'выполнено' : 'не выполнено'}
          </span>
        </div>

        <ProgressBar value={habit.progress} label="Прогресс" />

        <div className="detail-actions">
          <Button
            variant={habit.completedToday ? 'secondary' : 'primary'}
            onClick={handleToggle}
            aria-pressed={habit.completedToday}
          >
            {habit.completedToday ? 'Снять отметку' : 'Отметить выполненным'}
          </Button>
          <Button
            variant="danger"
            onClick={handleRemove}
          >
            Удалить
          </Button>
        </div>
      </Card>

      <div className="detail-section">
        <Card title="История за последние 7 дней">
          <div className="history-grid">
            {lastSevenDays.map((dateKey) => {
              const isToday = dateKey === todayKey
              const isDone = isToday
                ? habit.completedToday
                : completedDates.includes(dateKey)
              const dayClasses = [
                'history-day',
                isDone ? 'history-day-done' : '',
                isToday ? 'history-day-today' : ''
              ].filter(Boolean).join(' ')

              return (
                <div key={dateKey} className={dayClasses}>
                  <span className="history-date">
                    {isToday ? 'Сегодня' : formatShortDate(dateKey)}
                  </span>
                  <span className="history-status" aria-label={isDone ? 'Выполнено' : 'Не выполнено'}>
                    {isDone ? '✓' : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="detail-section">
        <Card>
          <ActivityHeatmap
            title="Календарь активности за 28 дней"
            subtitle={`Выполнено ${completedLast28} из 28 дней`}
            items={heatmapItems}
          />
        </Card>
      </div>
    </div>
  )
}
