import styles from './ActivityHeatmap.module.css'

import type { ActivityHeatmapProps, HeatmapDay } from '../../types'

function getIntensityLevel(item: HeatmapDay, fallbackMax: number): 0 | 1 | 2 | 3 | 4 {
  if (item.count <= 0) {
    return 0
  }

  const ceiling = Math.max(item.max ?? fallbackMax, 1)
  const ratio = Math.min(item.count / ceiling, 1)

  if (ratio <= 0.25) {
    return 1
  }

  if (ratio <= 0.5) {
    return 2
  }

  if (ratio <= 0.75) {
    return 3
  }

  return 4
}

const LEVEL_CLASSES = [
  styles.level0,
  styles.level1,
  styles.level2,
  styles.level3,
  styles.level4
] as const

export function ActivityHeatmap({
  items,
  title,
  subtitle,
  className = '',
  emptyMessage = 'Нет данных об активности'
}: ActivityHeatmapProps) {
  if (items.length === 0) {
    return (
      <div className={`${styles.wrapper} ${className}`.trim()}>
        {title && <h3 className={styles.title}>{title}</h3>}
        <p className={styles.empty}>{emptyMessage}</p>
      </div>
    )
  }

  const maxCount = Math.max(...items.map((item) => item.max ?? item.count), 1)

  return (
    <div className={`${styles.wrapper} ${className}`.trim()}>
      {(title || subtitle) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      )}

      <div className={styles.grid} role="grid" aria-label={title ?? 'Тепловая карта активности'}>
        {items.map((item) => {
          const level = getIntensityLevel(item, maxCount)
          const dayNumber = item.date.split('-')[2] ?? item.date
          const tooltip = item.label ?? `${item.date}: выполнено ${item.count}`

          return (
            <div
              key={item.date}
              role="gridcell"
              className={`${styles.cell} ${LEVEL_CLASSES[level]}`}
              title={tooltip}
              aria-label={tooltip}
              data-level={level}
            >
              {dayNumber}
            </div>
          )
        })}
      </div>

      <div className={styles.legend} aria-hidden="true">
        <span>Меньше</span>
        {LEVEL_CLASSES.map((levelClass, idx) => (
          <span key={idx} className={`${styles.legendSwatch} ${levelClass}`} />
        ))}
        <span>Больше</span>
      </div>
    </div>
  )
}
