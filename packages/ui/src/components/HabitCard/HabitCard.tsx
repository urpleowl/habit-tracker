import { HABIT_CATEGORY_LABELS } from '../../types'
import { Button } from '../Button'
import { Card } from '../Card'
import { ProgressBar } from '../ProgressBar'

import styles from './HabitCard.module.css'

import type { HabitCardProps } from '../../types'

export function HabitCard({ habit, onToggle, extraActions }: HabitCardProps) {
  const cardClassName = habit.completedToday
    ? `${styles.card} ${styles.completed}`
    : styles.card

  const categoryLabel = habit.category ? HABIT_CATEGORY_LABELS[habit.category] : null

  return (
    <Card className={cardClassName}>
      <div className={styles.header}>
        <h4 className={styles.name}>{habit.name}</h4>
        <span className={styles.streak}>{habit.streak} дн.</span>
      </div>

      {categoryLabel && (
        <div className={styles.categoryRow}>
          <span className={styles.category}>{categoryLabel}</span>
        </div>
      )}

      <ProgressBar
        value={habit.progress}
        label="Прогресс"
      />

      <div className={styles.statusRow}>
        {habit.completedToday ? (
          <span className={styles.statusCompleted}>
            <span className={styles.statusDot} aria-hidden="true" />
            Выполнено сегодня
          </span>
        ) : (
          <span className={styles.statusPending}>
            <span className={styles.statusDot} aria-hidden="true" />
            Ещё не отмечено
          </span>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant={habit.completedToday ? 'secondary' : 'primary'}
          className={styles.toggleButton}
          onClick={() => onToggle(habit.id)}
          aria-pressed={habit.completedToday}
          title={habit.completedToday
            ? 'Нажмите, чтобы снять отметку'
            : 'Отметить выполнение за сегодня'}
        >
          {habit.completedToday ? 'Выполнено' : 'Отметить'}
        </Button>
        {extraActions && (
          <div className={styles.extraActions}>{extraActions}</div>
        )}
      </div>
    </Card>
  )
}
