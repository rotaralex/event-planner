export type EventCategory = 'Tech' | 'Design' | 'Business' | 'Workshop' | 'Networking'

export interface EventItem {
  id: number
  title: string
  description: string
  category: EventCategory
  date: string
  location: string
  price: number
  organizerId: number
  likes: number
  isCustom?: boolean
}

export interface Organizer {
  id: number
  fullName: string
  email: string
  company: string
  role: string
  city: string
}

// Сирі DTO від DummyJSON
export interface ApiPost {
  id: number
  title: string
  body: string
  tags: string[]
  reactions: {
    likes: number
    dislikes: number
  }
  userId: number
}

export interface ApiPostsResponse {
  posts: ApiPost[]
  total: number
  skip: number
  limit: number
}

export interface ApiUser {
  id: number
  firstName: string
  lastName: string
  email: string
  company?: {
    name: string
    title: string
  }
  address?: {
    city: string
  }
}

export interface RegistrationRecord {
  id: string
  eventId: number
  eventTitle: string
  attendeeName: string
  attendeeEmail: string
  ticketsCount: number
  registeredAt: string
}