import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { App } from '../src/App'
import { HabitsProvider } from '../src/context/HabitsContext'
import { getTodayDateKey, loadHabits } from '../src/storage/habitsStorage'

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <HabitsProvider>
        <App />
      </HabitsProvider>
    </MemoryRouter>
  )
}

describe('Habit Tracker MVP Main Use Case', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('completes and unmarks a habit on the Home page and persists to localStorage', () => {
    renderApp(['/'])

    expect(screen.getByRole('heading', { name: 'Сегодня' })).toBeInTheDocument()
    expect(screen.getByText('1 из 3 привычек выполнено')).toBeInTheDocument()

    const firstHabitTitle = screen.getByText('Зарядка утром')
    const firstHabitCard = firstHabitTitle.closest('div')?.parentElement

    expect(firstHabitCard).not.toBeNull()

    if (!firstHabitCard) {
      return
    }

    expect(within(firstHabitCard).getByText('5 дн.')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('70%')).toBeInTheDocument()

    fireEvent.click(within(firstHabitCard).getByRole('button', { name: 'Отметить' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Привычка «Зарядка утром» отмечена как выполненная за сегодня'
    )
    expect(screen.getByText('2 из 3 привычек выполнено')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('Выполнено сегодня')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('6 дн.')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('80%')).toBeInTheDocument()

    const saved = loadHabits()
    const updated = saved.find((habit) => habit.id === '1')

    expect(updated?.completedToday).toBe(true)
    expect(updated?.completedDates).toContain(getTodayDateKey())

    fireEvent.click(within(firstHabitCard).getByRole('button', { name: 'Выполнено' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Отметка с привычки «Зарядка утром» снята'
    )
    expect(screen.getByText('1 из 3 привычек выполнено')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('5 дн.')).toBeInTheDocument()
    expect(within(firstHabitCard).getByText('70%')).toBeInTheDocument()
  })

  it('shows celebration message when all habits are completed', () => {
    renderApp(['/'])

    const markButtons = screen.getAllByRole('button', { name: 'Отметить' })

    markButtons.forEach((button) => {
      fireEvent.click(button)
    })

    expect(screen.getByText('3 из 3 привычек выполнено')).toBeInTheDocument()
    expect(screen.getByText('Отлично! Все привычки на сегодня выполнены!')).toBeInTheDocument()
  })

  it('creates, toggles, and deletes habits on Habits page', () => {
    renderApp(['/habits'])

    expect(screen.getByRole('heading', { name: 'Мои привычки' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '+ Добавить' }))

    const input = screen.getByLabelText('Название привычки')

    fireEvent.change(input, { target: { value: 'Медитация' } })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(screen.getByRole('status')).toHaveTextContent('Привычка «Медитация» добавлена')
    expect(screen.getByText('Медитация')).toBeInTheDocument()

    const newCard = screen.getByText('Медитация').closest('div')?.parentElement

    expect(newCard).not.toBeNull()

    if (!newCard) {
      return
    }

    fireEvent.click(within(newCard).getByRole('button', { name: 'Отметить' }))
    expect(within(newCard).getByText('Выполнено сегодня')).toBeInTheDocument()

    fireEvent.click(within(newCard).getByRole('button', { name: 'Удалить' }))
    expect(screen.getByRole('status')).toHaveTextContent('Привычка «Медитация» удалена')
    expect(screen.queryByText('Медитация')).not.toBeInTheDocument()
  })

  it('displays 7-day history, toggles, and deletes on HabitDetailPage', () => {
    renderApp(['/habits/1'])

    expect(screen.getByRole('heading', { name: 'Зарядка утром' })).toBeInTheDocument()
    const historyHeading = screen.getByRole('heading', { name: 'История за последние 7 дней' })
    const historyCard = historyHeading.parentElement

    expect(historyCard).not.toBeNull()

    if (historyCard) {
      expect(within(historyCard).getByText('Сегодня')).toBeInTheDocument()
    }

    fireEvent.click(screen.getByRole('button', { name: 'Отметить выполненным' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Привычка «Зарядка утром» отмечена как выполненная за сегодня'
    )
    expect(screen.getByText('Сегодня: выполнено')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(screen.getByRole('heading', { name: 'Мои привычки' })).toBeInTheDocument()
    expect(screen.queryByText('Зарядка утром')).not.toBeInTheDocument()
  })

  it('renders not-found state for unknown habit id and unknown routes', () => {
    const { unmount } = renderApp(['/habits/unknown-id'])

    expect(screen.getByText('Привычка не найдена')).toBeInTheDocument()
    unmount()

    renderApp(['/non-existent'])
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByText('Страница не найдена')).toBeInTheDocument()
  })

  it('renders Statistics page with charts and summary cards', () => {
    renderApp(['/statistics'])

    expect(screen.getByRole('heading', { name: 'Статистика' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Средний прогресс' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Прогресс по привычкам' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Серии выполнения' })).toBeInTheDocument()
  })

  it('handles corrupted, empty, and legacy localStorage data safely', () => {
    localStorage.setItem('habit-tracker-habits', '{broken-json')
    expect(loadHabits()).toHaveLength(3)

    localStorage.setItem('habit-tracker-habits', '[]')
    expect(loadHabits()).toEqual([])

    const legacyHabit = [{
      id: 'legacy-1',
      name: 'Старая привычка',
      completedToday: true,
      streak: 2,
      progress: 30
    }]

    localStorage.setItem('habit-tracker-habits', JSON.stringify(legacyHabit))

    const loaded = loadHabits()

    expect(loaded).toHaveLength(1)
    expect(loaded[0].completedDates).toEqual([getTodayDateKey()])

    renderApp(['/'])
    expect(screen.getByText('1 из 1 привычек выполнено')).toBeInTheDocument()
  })

  it('filters habits by search query, category, and status on Habits page', () => {
    renderApp(['/habits'])

    fireEvent.change(screen.getByLabelText('Фильтр по категории'), {
      target: { value: 'study' }
    })

    expect(screen.getByText('Чтение 30 минут')).toBeInTheDocument()
    expect(screen.queryByText('Зарядка утром')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Фильтр по категории'), {
      target: { value: 'all' }
    })

    const statusGroup = screen.getByRole('group', { name: 'Фильтр по статусу' })

    fireEvent.click(within(statusGroup).getByRole('button', { name: 'Выполнено' }))

    expect(screen.getByText('Чтение 30 минут')).toBeInTheDocument()
    expect(screen.queryByText('Пить воду')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Поиск привычек'), {
      target: { value: 'несуществующая' }
    })

    expect(screen.getByText('По выбранным фильтрам привычки не найдены.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Сбросить фильтры' }))
    expect(screen.getByText('Зарядка утром')).toBeInTheDocument()
  })

  it('renders 28-day activity heatmap on Statistics page', () => {
    renderApp(['/statistics'])

    expect(screen.getByRole('heading', { name: 'Тепловая карта активности (28 дней)' })).toBeInTheDocument()
    expect(screen.getAllByRole('gridcell')).toHaveLength(28)
  })
})
