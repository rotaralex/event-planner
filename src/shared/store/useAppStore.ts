import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EventItem, RegistrationRecord } from '../../features/events/types/event'

export interface ToastNotice {
  id: number
  text: string
  type: 'success' | 'info' | 'error'
}

interface AppState {
  theme: 'light' | 'dark'
  toggleTheme: () => void

  favoriteIds: number[]
  toggleFavorite: (eventId: number) => void

  customEvents: EventItem[]
  addCustomEvent: (event: EventItem) => void
  updateCustomEvent: (id: number, updates: Partial<EventItem>) => void
  removeCustomEvent: (id: number) => void

  registrations: RegistrationRecord[]
  addRegistration: (record: Omit<RegistrationRecord, 'id' | 'registeredAt'>) => void

  toast: ToastNotice | null
  showToast: (text: string, type?: ToastNotice['type']) => void
  dismissToast: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      favoriteIds: [],
      toggleFavorite: (eventId) => {
        const exists = get().favoriteIds.includes(eventId)
        set((state) => ({
          favoriteIds: exists
            ? state.favoriteIds.filter((id) => id !== eventId)
            : [...state.favoriteIds, eventId],
        }))
        get().showToast(
          exists ? 'Видалено з обраного' : 'Додано в обране',
          'info'
        )
      },

      customEvents: [],
      addCustomEvent: (event) =>
        set((state) => ({ customEvents: [event, ...state.customEvents] })),

      updateCustomEvent: (id, updates) =>
        set((state) => ({
          customEvents: state.customEvents.map((ev) =>
            ev.id === id ? { ...ev, ...updates } : ev
          ),
        })),

      removeCustomEvent: (id) =>
        set((state) => ({
          customEvents: state.customEvents.filter((ev) => ev.id !== id),
          favoriteIds: state.favoriteIds.filter((favId) => favId !== id),
        })),

      registrations: [],
      addRegistration: (record) =>
        set((state) => ({
          registrations: [
            {
              ...record,
              id: crypto.randomUUID(),
              registeredAt: new Date().toLocaleString('uk-UA'),
            },
            ...state.registrations,
          ],
        })),

      toast: null,
      showToast: (text, type = 'success') =>
        set({ toast: { id: Date.now(), text, type } }),
      dismissToast: () => set({ toast: null }),
    }),
    {
      name: 'event-planner-storage-v1',
      partialize: (state) => ({
        theme: state.theme,
        favoriteIds: state.favoriteIds,
        customEvents: state.customEvents,
        registrations: state.registrations,
      }),
    }
  )
)