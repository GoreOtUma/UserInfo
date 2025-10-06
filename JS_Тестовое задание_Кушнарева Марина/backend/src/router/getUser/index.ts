import { z } from 'zod'
import { trpc } from '../../lib/trpc'
import lodashOmit from 'lodash/omit'
import { zGetUserTrpcInput } from './input'

export const omit = <TObject extends Object, TKeys extends keyof TObject>(
  obj: TObject,
  keys: TKeys[]
): Omit<TObject, TKeys> => {
  return lodashOmit(obj, keys)
}

export const getUserTrpcRoute = trpc.procedure.input(zGetUserTrpcInput).query(async ({ ctx, input }) => {
  const user = await ctx.prisma.user.findUnique({
    where: {
      id: input.userInfo,
    },
    include: {
      group: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })
  return { user }
})
