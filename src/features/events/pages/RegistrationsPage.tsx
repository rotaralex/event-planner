import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { registrationSchema, type RegistrationFormData } from '../schemas/registrationSchema'
import { useEventsQuery } from '../hooks/useEventQueries'
import { useAppStore } from '../../../shared/store/useAppStore'

export default function RegistrationsPage() {
  const [searchParams] = useSearchParams()
  const preselectedId = Number(searchParams.get('eventId')) || 0

  const { data } = useEventsQuery({ limit: 20, skip: 0, search: '' })
  const customEvents = useAppStore((state) => state.customEvents)
  const registrations = useAppStore((state) => state.registrations)
  const addRegistration = useAppStore((state) => state.addRegistration)
  const showToast = useAppStore((state) => state.showToast)

  const availableEvents = [...customEvents, ...(data?.events ?? [])]

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      eventId: preselectedId,
      attendeeName: '',
      attendeeEmail: '',
      ticketsCount: 1,
    },
  })

  useEffect(() => {
    if (preselectedId > 0) {
      setValue('eventId', preselectedId)
    }
  }, [preselectedId, setValue])

  const onSubmit = async (formData: RegistrationFormData) => {
    const targetEvent = availableEvents.find((ev) => ev.id === formData.eventId)
    addRegistration({
      eventId: formData.eventId,
      eventTitle: targetEvent?.title ?? `Подія #${formData.eventId}`,
      attendeeName: formData.attendeeName,
      attendeeEmail: formData.attendeeEmail,
      ticketsCount: formData.ticketsCount,
    })
    showToast('Реєстрацію на подію підтверджено!')
    reset({
      eventId: 0,
      attendeeName: '',
      attendeeEmail: '',
      ticketsCount: 1,
    })
  }

  return (
    <section className="reg-layout">
      <div className="reg-form-card">
        <h1>Реєстрація на подію</h1>
        <p className="muted">Заповніть форму для бронювання квитків</p>

        <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field">
            <label htmlFor="reg-event">Оберіть подію *</label>
            <select id="reg-event" {...register('eventId', { valueAsNumber: true })}>
              <option value={0}>-- Оберіть зі списку --</option>
              {availableEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.date})
                </option>
              ))}
            </select>
            {errors.eventId && <span className="field-error">{errors.eventId.message}</span>}
          </div>

          <div className="field">
            <label htmlFor="reg-name">Імʼя та прізвище *</label>
            <input id="reg-name" type="text" placeholder="Олександр Ротар" {...register('attendeeName')} />
            {errors.attendeeName && (
              <span className="field-error">{errors.attendeeName.message}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-email">Email для квитка *</label>
            <input id="reg-email" type="email" placeholder="alex@example.com" {...register('attendeeEmail')} />
            {errors.attendeeEmail && (
              <span className="field-error">{errors.attendeeEmail.message}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reg-tickets">Кількість квитків (1–10) *</label>
            <input
              id="reg-tickets"
              type="number"
              {...register('ticketsCount', { valueAsNumber: true })}
            />
            {errors.ticketsCount && (
              <span className="field-error">{errors.ticketsCount.message}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Оформлення...' : 'Підтвердити реєстрацію'}
          </button>
        </form>
      </div>

      <div className="reg-history">
        <h2>Мої квитки ({registrations.length})</h2>
        {registrations.length === 0 ? (
          <div className="state-box">У вас поки немає оформлених реєстрацій.</div>
        ) : (
          <div className="tickets-list">
            {registrations.map((reg) => (
              <div key={reg.id} className="ticket-item">
                <h4>{reg.eventTitle}</h4>
                <p>
                  Учасник: <strong>{reg.attendeeName}</strong> ({reg.attendeeEmail})
                </p>
                <p className="muted">
                  Квитків: {reg.ticketsCount} • Оформлено: {reg.registeredAt}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}