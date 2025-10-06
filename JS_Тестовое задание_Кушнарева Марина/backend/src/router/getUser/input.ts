import { z } from 'zod'

export const zGetUserTrpcInput = z.object({
  userInfo: z.string().min(1),
})
