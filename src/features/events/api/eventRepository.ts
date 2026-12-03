import { httpClient } from '../../../shared/api/httpClient'
import type {
  ApiPost,
  ApiPostsResponse,
  ApiUser,
  EventCategory,
  EventItem,
  Organizer,
} from '../types/event'

const CATEGORIES: EventCategory[] = ['Tech', 'Design', 'Business', 'Workshop', 'Networking']
const CITIES = ['Київ', 'Львів', 'Чернівці', 'Одеса', 'Online']

function toEvent(dto: ApiPost, overrides?: Partial<EventItem>): EventItem {
  const category = overrides?.category ?? CATEGORIES[dto.id % CATEGORIES.length]
  const location = overrides?.location ?? CITIES[dto.id % CITIES.length]
  const day = String((dto.id % 28) + 1).padStart(2, '0')

  return {
    id: dto.id,
    title: dto.title,
    description: dto.body,
    category,
    date: overrides?.date ?? `2026-12-${day}`,
    location,
    price: overrides?.price ?? (dto.id % 4 === 0 ? 0 : (dto.id % 5) * 250),
    organizerId: dto.userId || 1,
    likes: dto.reactions?.likes ?? 0,
    isCustom: overrides?.isCustom ?? false,
  }
}

function toOrganizer(dto: ApiUser): Organizer {
  return {
    id: dto.id,
    fullName: `${dto.firstName} ${dto.lastName}`,
    email: dto.email,
    company: dto.company?.name ?? 'EventHub Ukraine',
    role: dto.company?.title ?? 'Event Coordinator',
    city: dto.address?.city ?? 'Київ',
  }
}

export interface PaginatedEvents {
  events: EventItem[]
  total: number
  skip: number
  limit: number
}

export const eventRepository = {
  async getEvents(
    params: { limit?: number; skip?: number; search?: string },
    signal?: AbortSignal
  ): Promise<PaginatedEvents> {
    const { limit = 8, skip = 0, search } = params
    const endpoint = search?.trim() ? '/posts/search' : '/posts'

    const data = await httpClient<ApiPostsResponse>(endpoint, {
      params: {
        limit,
        skip,
        ...(search?.trim() ? { q: search.trim() } : {}),
      },
      signal,
    })

    return {
      events: data.posts.map((post) => toEvent(post)),
      total: data.total,
      skip: data.skip,
      limit: data.limit,
    }
  },

  async getEventById(id: number, signal?: AbortSignal): Promise<EventItem> {
    const dto = await httpClient<ApiPost>(`/posts/${id}`, { signal })
    return toEvent(dto)
  },

  async getOrganizerById(userId: number, signal?: AbortSignal): Promise<Organizer> {
    const dto = await httpClient<ApiUser>(`/users/${userId}`, { signal })
    return toOrganizer(dto)
  },

  async createEvent(
    payload: Omit<EventItem, 'id' | 'organizerId' | 'likes' | 'isCustom'>
  ): Promise<EventItem> {
    const dto = await httpClient<ApiPost>('/posts/add', {
      method: 'POST',
      body: JSON.stringify({
        title: payload.title,
        body: payload.description,
        userId: 1,
      }),
    })

    return toEvent(
      { ...dto, id: Date.now(), reactions: { likes: 1, dislikes: 0 } },
      { ...payload, isCustom: true }
    )
  },

  async updateEvent(id: number, payload: Partial<EventItem>): Promise<Partial<EventItem>> {
    if (id > 250) return payload

    await httpClient<ApiPost>(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: payload.title,
        body: payload.description,
      }),
    })
    return payload
  },

  async deleteEvent(id: number): Promise<void> {
    if (id > 250) return
    await httpClient(`/posts/${id}`, { method: 'DELETE' })
  },
}