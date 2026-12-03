import { z } from 'zod'

export const eventSchema = z.object({
  title: z.string().trim().min(3, 'Назва події має містити щонайменше 3 символи'),
  description: z.string().trim().min(10, 'Опис має містити щонайменше 10 символів'),
  category: z.enum(['Tech', 'Design', 'Business', 'Workshop', 'Networking']),
  date: z.string().min(1, 'Оберіть дату проведення'),
  location: z.string().trim().min(2, 'Вкажіть місто або формат (наприклад, Online)'),
  price: z.number().min(0, 'Ціна не може бути відʼємною'),
})

export type EventFormData = z.infer<typeof eventSchema>