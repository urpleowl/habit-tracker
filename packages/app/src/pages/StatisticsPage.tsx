import { ActivityHeatmap, BarChart, Button, Card, ProgressBar } from '@habit-tracker/ui'
import { useRef, useState } from 'react'

import { useHabits } from '../context/HabitsContext'
import {
  exportHabitsToJson,
  getLastNDaysKeys,
  getTodayDateKey
} from '../storage/habitsStorage'

import type { ChangeEvent } from 'react'

export function StatisticsPage() {
  const { habits, importHabits } = useHabits()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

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

  const todayKey = getTodayDateKey()
  const last28Days = getLastNDaysKeys(28)
  const heatmapItems = last28Days.map((dateKey) => {
    const count = habits.reduce((acc, habit) => {
      const isDone = dateKey === todayKey
        ? habit.completedToday
        : (habit.completedDates ?? []).includes(dateKey)

      return acc + (isDone ? 1 : 0)
    }, 0)

    return {
      date: dateKey,
      count,
      max: Math.max(totalHabits, 1),
      label: `${dateKey}: выполнено ${count} из ${totalHabits}`
    }
  })

  const totalCompletions28 = heatmapItems.reduce((sum, day) => sum + day.count, 0)

  const handleExport = () => {
    const json = exportHabitsToJson(habits)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `habit-tracker-backup-${todayKey}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setStatusMessage(`Экспортировано привычек: ${habits.length}`)
  }

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const result = importHabits(text)

      setStatusMessage(
        result.ok
          ? `Импортировано привычек: ${result.count}`
          : 'Ошибка импорта: некорректный JSON-файл'
      )
    } catch {
      setStatusMessage('Ошибка чтения файла')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <div>
      <div className="page-intro">
        <h1 className="page-title">Статистика</h1>
        <p className="page-subtitle">Сводка выполнения, тепловая карта активности и динамика серий</p>
      </div>

      {statusMessage && (
        <div className="status-banner" role="status">
          {statusMessage}
        </div>
      )}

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
        <>
          <div className="heatmap-section">
            <Card>
              <ActivityHeatmap
                title="Тепловая карта активности (28 дней)"
                subtitle={`Всего отметок за 4 недели: ${totalCompletions28}`}
                items={heatmapItems}
              />
            </Card>
          </div>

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
        </>
      )}

      <div className="backup-section">
        <Card title="Резервное копирование данных">
          <p className="summary-note backup-note">
            Данные хранятся локально в браузере (localStorage). Вы можете сохранить резервную копию в JSON или восстановить её.
          </p>
          <div className="backup-actions">
            <Button variant="secondary" onClick={handleExport} disabled={totalHabits === 0}>
              Экспорт JSON
            </Button>
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
              Импорт JSON
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              aria-label="Импорт привычек из JSON"
              onChange={handleImportChange}
            />
          </div>
        </Card>
      </div>
    </div>
  )
}
