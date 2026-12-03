import { z } from 'zod'

export const registrationSchema = z.object({
  eventId: z.number().positive('Оберіть подію зі списку'),
  attendeeName: z.string().trim().min(2, 'Введіть ваше імʼя та прізвище'),
  attendeeEmail: z.string().trim().email('Введіть коректний email'),
  ticketsCount: z
    .number()
    .int('Кількість квитків має бути цілим числом')
    .min(1, 'Мінімум 1 квиток')
    .max(10, 'Максимум 10 квитків за одну реєстрацію'),
})

export type RegistrationFormData = z.infer<typeof registrationSchema>