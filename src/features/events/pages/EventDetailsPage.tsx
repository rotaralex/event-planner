import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  useEventDetailsQuery,
  useOrganizerQuery,
  useUpdateEventMutation,
  useDeleteEventMutation,
} from '../hooks/useEventQueries'
import { useAppStore } from '../../../shared/store/useAppStore'
import AsyncStateBox from '../../../shared/components/AsyncStateBox'
import EventFormDialog from '../components/EventFormDialog'

export default function EventDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const navigate = useNavigate()
  const numericId = Number(eventId)

  const [isEditOpen, setIsEditOpen] = useState(false)

  const { data: event, isLoading, error, refetch } = useEventDetailsQuery(numericId)
  // Dependent query: завантажуємо організатора лише після отримання organizerId
  const { data: organizer, isLoading: isOrgLoading } = useOrganizerQuery(event?.organizerId)

  const favoriteIds = useAppStore((state) => state.favoriteIds)
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)

  const updateMutation = useUpdateEventMutation()
  const deleteMutation = useDeleteEventMutation()

  if (isLoading || error || !event) {
    return (
      <div>
        <Link to="/events" className="back-link">
          ← Назад до каталогу
        </Link>
        <AsyncStateBox
          isLoading={isLoading}
          error={error}
          isEmpty={!isLoading && !error && !event}
          emptyMessage="Подію не знайдено"
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  const isFavorite = favoriteIds.includes(event.id)

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(event.id)
    navigate('/events')
  }

  return (
    <article className="details-wrapper">
      <Link to="/events" className="back-link">
        ← Назад до каталогу подій
      </Link>

      <div className="details-card">
        <div className="details-top">
          <span className="badge-category">{event.category}</span>
          <button
            type="button"
            className={`fav-btn ${isFavorite ? 'active' : ''}`}
            onClick={() => toggleFavorite(event.id)}
          >
            {isFavorite ? '★ В обраному' : '☆ В обране'}
          </button>
        </div>

        <h1>{event.title}</h1>
        <p className="details-desc">{event.description}</p>

        <div className="meta-grid">
          <div className="meta-box">
            <span className="meta-label">Дата проведення</span>
            <strong>📅 {event.date}</strong>
          </div>
          <div className="meta-box">
            <span className="meta-label">Локація</span>
            <strong>📍 {event.location}</strong>
          </div>
          <div className="meta-box">
            <span className="meta-label">Вартість участі</span>
            <strong>💳 {event.price === 0 ? 'Безкоштовно' : `${event.price} грн`}</strong>
          </div>
          <div className="meta-box">
            <span className="meta-label">Зацікавлених</span>
            <strong>❤️ {event.likes} учасників</strong>
          </div>
        </div>

        {/* Блок організатора (Dependent Query) */}
        <div className="organizer-card">
          <h3>Організатор події</h3>
          {isOrgLoading ? (
            <p className="muted">Завантаження профілю організатора...</p>
          ) : organizer ? (
            <div className="organizer-info">
              <p>
                <strong>{organizer.fullName}</strong> — {organizer.role} ({organizer.company})
              </p>
              <p className="muted">
                ✉️ {organizer.email} • 🏙️ {organizer.city}
              </p>
            </div>
          ) : (
            <p className="muted">Інформація про організатора недоступна</p>
          )}
        </div>

        <div className="details-actions">
          <Link to={`/registrations?eventId=${event.id}`} className="btn btn-primary">
            Зареєструватися на подію
          </Link>
          <button type="button" className="btn btn-outline" onClick={() => setIsEditOpen(true)}>
            Редагувати
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
          >
            {deleteMutation.isPending ? 'Видалення...' : 'Видалити'}
          </button>
        </div>
      </div>

      <EventFormDialog
        open={isEditOpen}
        mode="edit"
        initialEvent={event}
        isPending={updateMutation.isPending}
        onClose={() => setIsEditOpen(false)}
        onSubmit={async (formData) => {
          await updateMutation.mutateAsync({ id: event.id, data: formData })
        }}
      />
    </article>
  )
}