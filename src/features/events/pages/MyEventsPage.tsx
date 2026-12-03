import { useState } from 'react'
import { useAppStore } from '../../../shared/store/useAppStore'
import {
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
  useEventsQuery,
} from '../hooks/useEventQueries'
import EventCard from '../components/EventCard'
import EventFormDialog from '../components/EventFormDialog'
import type { EventItem } from '../types/event'

export default function MyEventsPage() {
  const customEvents = useAppStore((state) => state.customEvents)
  const favoriteIds = useAppStore((state) => state.favoriteIds)

  const { data } = useEventsQuery({ limit: 30, skip: 0, search: '' })
  const createMutation = useCreateEventMutation()
  const updateMutation = useUpdateEventMutation()
  const deleteMutation = useDeleteEventMutation()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)

  const allKnownEvents = [...customEvents, ...(data?.events ?? [])]
  const favoriteEvents = allKnownEvents.filter((ev) => favoriteIds.includes(ev.id))

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Мої події та обране</h1>
          <p className="muted">Керування створеними подіями та збереженими закладками</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
          + Нова подія
        </button>
      </div>

      <h2 className="section-subtitle">Створені мною ({customEvents.length})</h2>
      {customEvents.length === 0 ? (
        <div className="state-box">Ви ще не створили жодної власної події.</div>
      ) : (
        <div className="events-grid">
          {customEvents.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              onEdit={(target) => setEditingEvent(target)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </div>
      )}

      <h2 className="section-subtitle">Обрані події ({favoriteEvents.length})</h2>
      {favoriteEvents.length === 0 ? (
        <div className="state-box">Список обраних подій порожній.</div>
      ) : (
        <div className="events-grid">
          {favoriteEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}

      <EventFormDialog
        open={isCreateOpen}
        mode="create"
        isPending={createMutation.isPending}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (formData) => {
          await createMutation.mutateAsync(formData)
        }}
      />

      <EventFormDialog
        open={Boolean(editingEvent)}
        mode="edit"
        initialEvent={editingEvent ?? undefined}
        isPending={updateMutation.isPending}
        onClose={() => setEditingEvent(null)}
        onSubmit={async (formData) => {
          if (!editingEvent) return
          await updateMutation.mutateAsync({ id: editingEvent.id, data: formData })
        }}
      />
    </section>
  )
}