import { BarChart, Card, ProgressBar } from '@habit-tracker/ui'

import { useHabits } from '../context/HabitsContext'

export function StatisticsPage() {
  const { habits } = useHabits()

  const totalHabits = habits.length
  const completedToday = habits.filter((h) => h.completedToday).length
  const avgProgress = totalHabits > 0
    ? Math.round(
      habits.reduce((sum, h) => sum + h.progress, 0) / totalHabits
    )
    : 0
  const maxStreak = totalHabits > 0
    ? Math.max(...habits.map((h) => h.streak))
    : 0
  const totalStreak = habits.reduce((sum, h) => sum + h.streak, 0)

  const progressItems = [...habits]
    .sort((a, b) => b.progress - a.progress)
    .map((habit) => ({
      id: habit.id,
      label: habit.name,
      value: habit.progress,
      max: 100
    }))

  const streakItems = [...habits]
    .sort((a, b) => b.streak - a.streak)
    .map((habit) => ({
      id: habit.id,
      label: habit.name,
      value: habit.streak
    }))

  return (
    <div>
      <div className="page-intro">
        <h1 className="page-title">Статистика</h1>
        <p className="page-subtitle">Сводка выполнения и динамика серий</p>
      </div>

      <div className="stats-grid">
        <Card title="Сегодня">
          <ProgressBar
            value={totalHabits > 0
              ? Math.round((completedToday / totalHabits) * 100)
              : 0}
            label="Выполнено сегодня"
          />
          <p className="summary-note">
            {completedToday} из {totalHabits} привычек
          </p>
        </Card>

        <Card title="Средний прогресс">
          <ProgressBar value={avgProgress} label="По всем привычкам" />
          <p className="summary-note">
            Всего привычек: {totalHabits}
          </p>
        </Card>

        <Card title="Серии">
          <p className="stat-figure">
            <span className="stat-number">{maxStreak}</span>
            <span className="stat-unit">дней макс.</span>
          </p>
          <p className="summary-note">
            Сумма серий: {totalStreak} дней
          </p>
        </Card>
      </div>

      {totalHabits === 0 ? (
        <Card>
          <p className="empty-note">
            Добавьте привычки, чтобы увидеть статистику и графики.
          </p>
        </Card>
      ) : (
        <div className="charts-grid">
          <Card>
            <BarChart
              title="Прогресс по привычкам"
              items={progressItems}
            />
          </Card>

          <Card>
            <BarChart
              title="Серии выполнения"
              items={streakItems}
            />
          </Card>
        </div>
      )}
    </div>
  )
}
