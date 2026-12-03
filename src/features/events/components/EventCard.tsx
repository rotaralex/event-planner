import { Link } from 'react-router'
import type { EventItem } from '../types/event'
import { useAppStore } from '../../../shared/store/useAppStore'

interface EventCardProps {
  event: EventItem
  onEdit?: (event: EventItem) => void
  onDelete?: (id: number) => void
}

export default function EventCard({ event, onEdit, onDelete }: EventCardProps) {
  const favoriteIds = useAppStore((state) => state.favoriteIds)
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)
  const isFavorite = favoriteIds.includes(event.id)

  return (
    <article className="event-card">
      <div className="event-card-top">
        <span className="badge-category">{event.category}</span>
        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => toggleFavorite(event.id)}
          aria-label={isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
        >
          {isFavorite ? '★ В обраному' : '☆ В обране'}
        </button>
      </div>

      <h3 className="event-card-title">
        <Link to={`/events/${event.id}`}>{event.title}</Link>
      </h3>

      <p className="event-card-desc">
        {event.description.length > 110
          ? `${event.description.slice(0, 110)}...`
          : event.description}
      </p>

      <div className="event-card-meta">
        <span>📅 {event.date}</span>
        <span>📍 {event.location}</span>
        <span>
          💳 {event.price === 0 ? 'Безкоштовно' : `${event.price} грн`}
        </span>
      </div>

      <div className="event-card-footer">
        <Link to={`/events/${event.id}`} className="btn btn-outline">
          Детальніше →
        </Link>

        <div className="card-actions">
          {onEdit && (
            <button type="button" className="btn btn-ghost" onClick={() => onEdit(event)}>
              Редагувати
            </button>
          )}
          {onDelete && (
            <button type="button" className="btn btn-danger-ghost" onClick={() => onDelete(event.id)}>
              Видалити
            </button>
          )}
        </div>
      </div>
    </article>
  )
}