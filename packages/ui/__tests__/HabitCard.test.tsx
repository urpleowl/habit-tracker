import { fireEvent, render, screen } from '@testing-library/react'

import { HabitCard } from '../src/components/HabitCard'

import type { Habit } from '../src/types'

const baseHabit: Habit = {
  id: 'habit-1',
  name: 'Зарядка утром',
  completedToday: false,
  streak: 5,
  progress: 70
}

describe('HabitCard', () => {
  it('renders pending habit state and triggers onToggle with habit id', () => {
    const onToggle = jest.fn()

    render(<HabitCard habit={baseHabit} onToggle={onToggle} />)

    expect(screen.getByText('Зарядка утром')).toBeInTheDocument()
    expect(screen.getByText('5 дн.')).toBeInTheDocument()
    expect(screen.getByText('70%')).toBeInTheDocument()
    expect(screen.getByText('Ещё не отмечено')).toBeInTheDocument()

    const toggleBtn = screen.getByRole('button', { name: 'Отметить' })

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(toggleBtn)
    expect(onToggle).toHaveBeenCalledWith('habit-1')
  })

  it('renders completed habit state and extraActions', () => {
    const onToggle = jest.fn()
    const completedHabit: Habit = {
      ...baseHabit,
      completedToday: true,
      streak: 6,
      progress: 80
    }

    const { container } = render(
      <HabitCard
        habit={completedHabit}
        onToggle={onToggle}
        extraActions={<button type="button">Подробнее</button>}
      />
    )

    expect(container.firstChild).toHaveClass('completed')
    expect(screen.getByText('Выполнено сегодня')).toBeInTheDocument()
    expect(screen.getByText('Подробнее')).toBeInTheDocument()

    const toggleBtn = screen.getByRole('button', { name: 'Выполнено' })

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(toggleBtn)
    expect(onToggle).toHaveBeenCalledWith('habit-1')
  })
})
