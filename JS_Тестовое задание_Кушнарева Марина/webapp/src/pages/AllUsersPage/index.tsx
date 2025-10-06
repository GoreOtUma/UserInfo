import { Link } from 'react-router-dom'
import { Segment } from '../../components/Segment'
import { getViewUserRoute } from '../../lib/routes'
import { trpc } from '../../lib/trpc'
import css from './index.module.scss'
import { Table } from '../../components/Table'
import { withPageWrapper } from '../../lib/pageWrapper'
import { Alert } from '../../components/Alert'
import { useForm } from '../../lib/form'
import { zGetUsersTrpcInput } from '@userinfo/backend/src/router/getUsers/input'
import { useDebounceValue } from 'usehooks-ts'
import formatPhone from '../../utils/formatPhone'
import InfiniteScroll from 'react-infinite-scroller'
import { layoutContentElRef } from '../../components/Layout'
import { Loader } from '../../components/Loader'
import { Input } from '../../components/Input'

export const AllUsersPage = withPageWrapper({
  title: 'IdeaNick',
  isTitleExact: true,
})(() => {
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '10%',
      render: (id: string, user: any) => (
        <Link to={getViewUserRoute({ userInfo: user.id })} className={css.userLink}>
          {id}
        </Link>
      ),
    },
    {
      key: 'fullName',
      title: 'ФИО',
      width: '20%',
      render: (_: any, user: any) => (
        <Link to={getViewUserRoute({ userInfo: user.id })} className={css.userLink}>
          {user.lastName} {user.firstName} {user.patronymic || ''}
        </Link>
      ),
    },
    {
      key: 'email',
      title: 'Email',
      width: '15%',
      render: (email: string) =>
        email ? (
          <a href={`mailto:${email}`} className={css.emailLink}>
            {email}
          </a>
        ) : (
          '-'
        ),
    },
    {
      key: 'telephone',
      title: 'Телефон',
      width: '15%',
      render: (telephone: string) => formatPhone(telephone.toString()) || '',
    },
    {
      key: 'group',
      title: 'Группа',
      width: '15%',
      render: (group: any) => group?.name || '',
    },
  ]

  const { formik } = useForm({
    initialValues: { search: '' },
    validationSchema: zGetUsersTrpcInput.pick({ search: true }),
  })

  const debouncedValue = useDebounceValue(formik.values.search, 300)

  const { data, error, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage, isRefetching } =
    trpc.getUsers.useInfiniteQuery(
      {
        search: debouncedValue[0],
      },
      {
        getNextPageParam: (lastPage) => {
          return lastPage.nextCursor
        },
      }
    )

  const allUsers = data?.pages.flatMap((page) => page.users) || []

  return (
    <Segment title='Пользователи'>
      <div className={css.filter}>
        <Input
          maxWidth={'100%'}
          label='Поиск'
          name='search'
          formik={formik}
          placeholder='Введите ФИО, Email или телефон'
        />
      </div>

      {isLoading || isRefetching ? (
        <Loader type='section' />
      ) : isError ? (
        <Alert color='red'>{error.message}</Alert>
      ) : !allUsers.length ? (
        <Alert color='brown'>Пользователи не найдены</Alert>
      ) : (
        <div className={css.users}>
          <InfiniteScroll
            threshold={250}
            loadMore={() => {
              if (!isFetchingNextPage && hasNextPage) {
                void fetchNextPage()
              }
            }}
            hasMore={hasNextPage}
            loader={
              <div className={css.more} key='loader'>
                <Loader type='section' />
              </div>
            }
            getScrollParent={() => layoutContentElRef.current}
            useWindow={(layoutContentElRef.current && getComputedStyle(layoutContentElRef.current).overflow) !== 'auto'}
          >
            <Table columns={columns} data={allUsers} loading={isLoading} emptyMessage='Пользователи не найдены' />
          </InfiniteScroll>
        </div>
      )}
    </Segment>
  )
})
