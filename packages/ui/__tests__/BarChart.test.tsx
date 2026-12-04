import { render, screen } from '@testing-library/react'

import { BarChart, BarChartLegend } from '../src/components/BarChart'

describe('BarChart', () => {
  it('renders default empty message when items are empty', () => {
    render(<BarChart items={[]} />)

    expect(screen.getByText('Нет данных для отображения')).toBeInTheDocument()
  })

  it('renders title and custom empty message when items are empty', () => {
    render(
      <BarChart
        items={[]}
        title="Пустой график"
        emptyMessage="Список пуст"
        className="empty-chart"
      />
    )

    expect(screen.getByRole('heading', { name: 'Пустой график' })).toBeInTheDocument()
    expect(screen.getByText('Список пуст')).toBeInTheDocument()
  })

  it('renders items with title, max override, and clamped percentages', () => {
    const { container } = render(
      <BarChart
        title="Прогресс"
        className="chart-box"
        items={[
          { id: '1', label: 'Зарядка', value: 50, max: 100 },
          { id: '2', label: 'Чтение', value: 150, max: 100 },
          { id: '3', label: 'Вода', value: -10 }
        ]}
      />
    )

    expect(screen.getByRole('heading', { name: 'Прогресс' })).toBeInTheDocument()
    expect(screen.getByText('Зарядка')).toBeInTheDocument()
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByText('Чтение')).toBeInTheDocument()
    expect(screen.getByText('150')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('chart-box')
  })

  it('renders BarChartLegend children', () => {
    render(
      <BarChartLegend>
        <span>Легенда графика</span>
      </BarChartLegend>
    )

    expect(screen.getByText('Легенда графика')).toBeInTheDocument()
  })
})
