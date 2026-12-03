import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useEventsQuery, useCreateEventMutation } from '../hooks/useEventQueries'
import { useAppStore } from '../../../shared/store/useAppStore'
import EventCard from '../components/EventCard'
import EventFormDialog from '../components/EventFormDialog'
import AsyncStateBox from '../../../shared/components/AsyncStateBox'
import type { EventCategory } from '../types/event'

const PAGE_SIZE = 8

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  // Query Params из URL
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const category = (searchParams.get('category') as EventCategory | 'all') || 'all'
  const sort = searchParams.get('sort') || 'default'
  const urlSearch = searchParams.get('q') || ''

  const [searchInput, setSearchInput] = useState(urlSearch)

  // Debounce для поиска
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams)
      if (searchInput.trim()) {
        next.set('q', searchInput.trim())
        next.set('page', '1')
      } else {
        next.delete('q')
      }
      if (next.toString() !== searchParams.toString()) {
        setSearchParams(next, { replace: true })
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput, searchParams, setSearchParams])

  const skip = (page - 1) * PAGE_SIZE
  const { data, isLoading, error, refetch, isFetching } = useEventsQuery({
    limit: PAGE_SIZE,
    skip,
    search: urlSearch,
  })

  const customEvents = useAppStore((state) => state.customEvents)
  const createMutation = useCreateEventMutation()

  const updateParam = (key: string, value: string, resetPage = true) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all' || value === 'default') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    if (resetPage) next.set('page', '1')
    setSearchParams(next)
  }

  // Объединяем собственные события (на 1-й странице) + серверные, применяем фильтр и сортировку
  const displayedEvents = useMemo(() => {
    const serverList = data?.events ?? []
    const combined = page === 1 && !urlSearch ? [...customEvents, ...serverList] : serverList

    const filtered =
      category === 'all' ? combined : combined.filter((ev) => ev.category === category)

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'date') return a.date.localeCompare(b.date)
      return 0
    })
  }, [data?.events, customEvents, page, urlSearch, category, sort])

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Каталог подій</h1>
          <p className="muted">Знаходьте конференції, воркшопи та створюйте власні заходи</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
          + Створити подію
        </button>
      </div>

      {/* Панель пошуку, фільтрації та сортування */}
      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Пошук подій за назвою..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          aria-label="Фільтр за категорією"
        >
          <option value="all">Усі категорії</option>
          <option value="Tech">Tech</option>
          <option value="Design">Design</option>
          <option value="Business">Business</option>
          <option value="Workshop">Workshop</option>
          <option value="Networking">Networking</option>
        </select>

        <select
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value, false)}
          aria-label="Сортування"
        >
          <option value="default">За замовчуванням</option>
          <option value="date">За датою проведення</option>
          <option value="price-asc">Ціна: від дешевших</option>
          <option value="price-desc">Ціна: від дорожчих</option>
        </select>
      </div>

      {isFetching && !isLoading && <p className="sync-hint">Оновлення списку...</p>}

      <AsyncStateBox
        isLoading={isLoading}
        error={error}
        isEmpty={!isLoading && !error && displayedEvents.length === 0}
        emptyMessage="Подій за обраними параметрами не знайдено."
        onRetry={() => refetch()}
      />

      {!isLoading && !error && displayedEvents.length > 0 && (
        <>
          <div className="events-grid">
            {displayedEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>

          <div className="pagination">
            <button
              type="button"
              className="btn btn-outline"
              disabled={page <= 1}
              onClick={() => updateParam('page', String(page - 1), false)}
            >
              ← Попередня
            </button>
            <span>
              Сторінка <strong>{page}</strong> з <strong>{totalPages}</strong>
            </span>
            <button
              type="button"
              className="btn btn-outline"
              disabled={page >= totalPages}
              onClick={() => updateParam('page', String(page + 1), false)}
            >
              Наступна →
            </button>
          </div>
        </>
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
    </section>
  )
}