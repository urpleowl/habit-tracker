import { Link, NavLink } from 'react-router-dom'

import { AppRoutes } from './routes'

export function App() {
  return (
    <div className="container">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-dot" aria-hidden="true" />
          Habit Tracker
        </Link>

        <nav className="nav" aria-label="Основная навигация">
          <NavLink
            to="/"
            className={({ isActive }) => isActive ? 'active' : undefined}
            end
          >
            Сегодня
          </NavLink>
          <NavLink
            to="/habits"
            className={({ isActive }) => isActive ? 'active' : undefined}
          >
            Привычки
          </NavLink>
          <NavLink
            to="/statistics"
            className={({ isActive }) => isActive ? 'active' : undefined}
          >
            Статистика
          </NavLink>
        </nav>
      </header>

      <main>
        <AppRoutes />
      </main>
    </div>
  )
}
