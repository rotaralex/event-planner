import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AppLayout from './AppLayout'
import EventsPage from '../features/events/pages/EventsPage'

// Lazy loading маршрутів (code splitting)
const EventDetailsPage = lazy(() => import('../features/events/pages/EventDetailsPage'))
const MyEventsPage = lazy(() => import('../features/events/pages/MyEventsPage'))
const RegistrationsPage = lazy(() => import('../features/events/pages/RegistrationsPage'))

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="state-box">Завантаження сторінки...</div>}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/events" replace />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailsPage />} />
            <Route path="/my-events" element={<MyEventsPage />} />
            <Route path="/registrations" element={<RegistrationsPage />} />
            <Route path="*" element={<Navigate to="/events" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}