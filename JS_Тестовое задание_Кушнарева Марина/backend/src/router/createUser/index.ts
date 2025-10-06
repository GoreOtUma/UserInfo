import { trpc } from '../../lib/trpc'
import { zCreateUserTrpcInput } from './input'

export const createUserTrpcRoute = trpc.procedure.input(zCreateUserTrpcInput).mutation(async ({ input, ctx }) => {
  await ctx.prisma.user.create({
    data: input,
  })
  return true
})
