import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAppStore } from '../shared/store/useAppStore'
import ToastContainer from '../shared/components/ToastContainer'

export default function AppLayout() {
  const theme = useAppStore((state) => state.theme)
  const toggleTheme = useAppStore((state) => state.toggleTheme)
  const favoriteCount = useAppStore((state) => state.favoriteIds.length)
  const regCount = useAppStore((state) => state.registrations.length)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <div className="app-wrapper">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/events" className="logo">
            🎟️ EventPlanner
          </NavLink>

          <nav className="main-nav">
            <NavLink to="/events" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              Каталог подій
            </NavLink>
            <NavLink to="/my-events" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              Мої та обрані ({favoriteCount})
            </NavLink>
            <NavLink to="/registrations" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              Реєстрація ({regCount})
            </NavLink>
          </nav>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Перемкнути тему"
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </header>

      <main className="main-container">
        <Outlet />
      </main>

      <ToastContainer />
    </div>
  )
}