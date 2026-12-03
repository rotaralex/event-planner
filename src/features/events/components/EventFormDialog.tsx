import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventSchema, type EventFormData } from '../schemas/eventSchema'
import type { EventItem } from '../types/event'

interface EventFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  initialEvent?: EventItem
  isPending?: boolean
  onClose: () => void
  onSubmit: (data: EventFormData) => Promise<void>
}

export default function EventFormDialog({
  open,
  mode,
  initialEvent,
  isPending = false,
  onClose,
  onSubmit,
}: EventFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: initialEvent?.title ?? '',
      description: initialEvent?.description ?? '',
      category: initialEvent?.category ?? 'Tech',
      date: initialEvent?.date ?? '2026-12-15',
      location: initialEvent?.location ?? 'Київ',
      price: initialEvent?.price ?? 0,
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        title: initialEvent?.title ?? '',
        description: initialEvent?.description ?? '',
        category: initialEvent?.category ?? 'Tech',
        date: initialEvent?.date ?? '2026-12-15',
        location: initialEvent?.location ?? 'Київ',
        price: initialEvent?.price ?? 0,
      })
    }
  }, [open, initialEvent, reset])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPending) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, isPending, onClose])

  if (!open) return null

  const submitHandler = async (data: EventFormData) => {
    await onSubmit(data)
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onClick={() => !isPending && onClose()}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="event-modal-title">
            {mode === 'create' ? 'Створити нову подію' : 'Редагувати подію'}
          </h3>
          <button
            type="button"
            className="icon-close"
            disabled={isPending}
            onClick={onClose}
            aria-label="Закрити"
          >
            ✕
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit(submitHandler)}>
          <div className="field">
            <label htmlFor="ev-title">Назва події *</label>
            <input id="ev-title" type="text" autoFocus disabled={isPending} {...register('title')} />
            {errors.title && <span className="field-error">{errors.title.message}</span>}
          </div>

          <div className="field">
            <label htmlFor="ev-desc">Опис події *</label>
            <textarea id="ev-desc" rows={3} disabled={isPending} {...register('description')} />
            {errors.description && <span className="field-error">{errors.description.message}</span>}
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="ev-cat">Категорія</label>
              <select id="ev-cat" disabled={isPending} {...register('category')}>
                <option value="Tech">Tech</option>
                <option value="Design">Design</option>
                <option value="Business">Business</option>
                <option value="Workshop">Workshop</option>
                <option value="Networking">Networking</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="ev-date">Дата *</label>
              <input id="ev-date" type="date" disabled={isPending} {...register('date')} />
              {errors.date && <span className="field-error">{errors.date.message}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="ev-loc">Локація *</label>
              <input id="ev-loc" type="text" disabled={isPending} {...register('location')} />
              {errors.location && <span className="field-error">{errors.location.message}</span>}
            </div>

            <div className="field">
              <label htmlFor="ev-price">Ціна квитка (грн)</label>
              <input
                id="ev-price"
                type="number"
                disabled={isPending}
                {...register('price', { valueAsNumber: true })}
              />
              {errors.price && <span className="field-error">{errors.price.message}</span>}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" disabled={isPending} onClick={onClose}>
              Скасувати
            </button>
            <button type="submit" className="btn btn-primary" disabled={isPending}>
              {isPending ? 'Збереження...' : mode === 'create' ? 'Створити подію' : 'Зберегти зміни'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}