import { trpc } from '../../lib/trpc'
import { zGetUsersTrpcInput } from './input'
import lodashOmit from 'lodash/omit'

const omit = <TObject extends Object, TKeys extends keyof TObject>(
  obj: TObject,
  keys: TKeys[]
): Omit<TObject, TKeys> => {
  return lodashOmit(obj, keys)
}

const trpcLoggedProcedure = trpc.procedure.use(
  trpc.middleware(async ({ path, type, next, ctx, rawInput }) => {
    const start = Date.now()
    const result = await next()
    const durationMs = Date.now() - start
    const meta = {
      path,
      type,
      userId: null,
      durationMs,
      rawInput: rawInput || null,
    }
    return result
  })
)

export const getUsersTrpcRoute = trpcLoggedProcedure.input(zGetUsersTrpcInput).query(async ({ ctx, input }) => {
  const normalizedSearch = input?.search ? input.search.trim().replace(/[\s\n\t]/g, ' & ') : undefined
  const rawUsers = await ctx.prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      patronymic: true,
      telephone: true,
      group: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    where: {
      ...(!normalizedSearch
        ? {}
        : {
            OR: [
              {
                id: {
                  search: normalizedSearch,
                },
              },
              {
                lastName: {
                  search: normalizedSearch,
                },
              },
              {
                firstName: {
                  search: normalizedSearch,
                },
              },
              {
                patronymic: {
                  search: normalizedSearch,
                },
              },
            ],
          }),
    },
    orderBy: [
      {
        id: 'desc',
      },
    ],
    cursor: input?.cursor ? { id: input.cursor } : undefined,
    take: (input?.limit || 10) + 1,
  })
  const limit = input?.limit || 10
  const nextUser = rawUsers.at(limit)
  const nextCursor = nextUser?.id
  const rawUsersExceptNext = rawUsers.slice(0, limit)
  const usersExceptNext = rawUsersExceptNext.map((user) => ({
    ...omit(user, ['group']),
    group: user.group
      ? {
          id: user.group.id,
          name: user.group.name,
        }
      : null,
  }))

  return { users: usersExceptNext, nextCursor }
})
