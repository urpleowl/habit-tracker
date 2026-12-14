import { render, screen } from '@testing-library/react'

import { ActivityHeatmap } from '../src/components/ActivityHeatmap'

describe('ActivityHeatmap', () => {
  it('renders empty state when items list is empty', () => {
    render(
      <ActivityHeatmap
        items={[]}
        title="Активность"
        emptyMessage="Пока пусто"
      />
    )

    expect(screen.getByText('Активность')).toBeInTheDocument()
    expect(screen.getByText('Пока пусто')).toBeInTheDocument()
  })

  it('renders grid cells with intensity levels 0 through 4', () => {
    render(
      <ActivityHeatmap
        title="Активность за 5 дней"
        subtitle="Последние дни"
        items={[
          { date: '2026-12-01', count: 0, max: 4 },
          { date: '2026-12-02', count: 1, max: 4 },
          { date: '2026-12-03', count: 2, max: 4 },
          { date: '2026-12-04', count: 3, max: 4 },
          { date: '2026-12-05', count: 4, max: 4, label: 'Максимум' }
        ]}
      />
    )

    expect(screen.getByText('Активность за 5 дней')).toBeInTheDocument()
    expect(screen.getByText('Последние дни')).toBeInTheDocument()

    const cells = screen.getAllByRole('gridcell')

    expect(cells).toHaveLength(5)
    expect(cells[0]).toHaveAttribute('data-level', '0')
    expect(cells[1]).toHaveAttribute('data-level', '1')
    expect(cells[2]).toHaveAttribute('data-level', '2')
    expect(cells[3]).toHaveAttribute('data-level', '3')
    expect(cells[4]).toHaveAttribute('data-level', '4')
    expect(cells[4]).toHaveAttribute('aria-label', 'Максимум')
  })

  it('falls back to max count when item.max is omitted', () => {
    render(
      <ActivityHeatmap
        items={[
          { date: '2026-12-06', count: 2 }
        ]}
      />
    )

    const cell = screen.getByRole('gridcell')

    expect(cell).toHaveAttribute('data-level', '4')
    expect(cell).toHaveTextContent('06')
  })
})
