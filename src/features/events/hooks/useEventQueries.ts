import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import { eventRepository, type PaginatedEvents } from '../api/eventRepository'
import type { EventFormData } from '../schemas/eventSchema'
import type { EventItem } from '../types/event'
import { useAppStore } from '../../../shared/store/useAppStore'

export const eventKeys = {
  all: ['events'] as const,
  list: (params: { limit: number; skip: number; search: string }) =>
    [...eventKeys.all, 'list', params] as const,
  detail: (id: number) => [...eventKeys.all, 'detail', id] as const,
  organizer: (userId: number) => ['organizers', userId] as const,
}

export function useEventsQuery(params: { limit: number; skip: number; search: string }) {
  return useQuery({
    queryKey: eventKeys.list(params),
    queryFn: ({ signal }) => eventRepository.getEvents(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useEventDetailsQuery(eventId: number) {
  const customEvents = useAppStore((state) => state.customEvents)
  const localCustom = customEvents.find((ev) => ev.id === eventId)

  return useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: ({ signal }) => {
      if (localCustom) return Promise.resolve(localCustom)
      return eventRepository.getEventById(eventId, signal)
    },
    enabled: !Number.isNaN(eventId) && eventId > 0,
  })
}

// Dependent query: завантажується лише після того, як отримано organizerId із події
export function useOrganizerQuery(organizerId?: number) {
  return useQuery({
    queryKey: eventKeys.organizer(organizerId ?? 0),
    queryFn: ({ signal }) => eventRepository.getOrganizerById(organizerId!, signal),
    enabled: Boolean(organizerId && organizerId > 0),
  })
}

export function useCreateEventMutation() {
  const queryClient = useQueryClient()
  const addCustomEvent = useAppStore((state) => state.addCustomEvent)
  const showToast = useAppStore((state) => state.showToast)

  return useMutation({
    mutationFn: (data: EventFormData) => eventRepository.createEvent(data),
    onSuccess: (createdEvent) => {
      addCustomEvent(createdEvent)
      queryClient.invalidateQueries({ queryKey: eventKeys.all })
      showToast('Подію успішно створено!')
    },
    onError: (err: Error) => {
      showToast(err.message || 'Не вдалося створити подію', 'error')
    },
  })
}

export function useUpdateEventMutation() {
  const queryClient = useQueryClient()
  const updateCustomEvent = useAppStore((state) => state.updateCustomEvent)
  const showToast = useAppStore((state) => state.showToast)

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: EventFormData }) =>
      eventRepository.updateEvent(id, data),
    // Optimistic update у кеші TanStack Query
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: eventKeys.detail(id) })
      const previousDetail = queryClient.getQueryData<EventItem>(eventKeys.detail(id))

      if (previousDetail) {
        queryClient.setQueryData<EventItem>(eventKeys.detail(id), {
          ...previousDetail,
          ...data,
        })
      }
      updateCustomEvent(id, data)
      return { previousDetail }
    },
    onError: (err: Error, { id }, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(eventKeys.detail(id), context.previousDetail)
      }
      showToast(err.message || 'Помилка оновлення події', 'error')
    },
    onSuccess: () => {
      showToast('Зміни збережено!')
    },
  })
}

export function useDeleteEventMutation() {
  const queryClient = useQueryClient()
  const removeCustomEvent = useAppStore((state) => state.removeCustomEvent)
  const showToast = useAppStore((state) => state.showToast)

  return useMutation({
    mutationFn: (id: number) => eventRepository.deleteEvent(id),
    // Optimistic update: миттєве прибирання зі списку
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: eventKeys.all })
      const previousLists = queryClient.getQueriesData<PaginatedEvents>({
        queryKey: eventKeys.all,
      })

      queryClient.setQueriesData<PaginatedEvents>(
        { queryKey: eventKeys.all },
        (old) => {
          if (!old || !('events' in old)) return old
          return {
            ...old,
            events: old.events.filter((ev) => ev.id !== id),
            total: Math.max(0, old.total - 1),
          }
        }
      )
      removeCustomEvent(id)
      return { previousLists }
    },
    onError: (err: Error, _id, context) => {
      context?.previousLists.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      showToast(err.message || 'Не вдалося видалити подію', 'error')
    },
    onSuccess: () => {
      showToast('Подію видалено', 'info')
    },
  })
}