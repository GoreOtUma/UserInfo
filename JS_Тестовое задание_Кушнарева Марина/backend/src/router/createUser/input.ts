import { z } from 'zod'

export const zCreateUserTrpcInput = z.object({
  email: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  patronymic: z.string().min(1),
  telephone: z.number().min(1),
})
