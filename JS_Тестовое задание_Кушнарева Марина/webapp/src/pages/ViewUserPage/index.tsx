import { Segment } from '../../components/Segment'
import { getViewUserRoute } from '../../lib/routes'
import { trpc } from '../../lib/trpc'
//import css from './index.module.scss'
import { withPageWrapper } from '../../lib/pageWrapper'

export const ViewUserPage = withPageWrapper({
  useQuery: () => {
    const { userInfo } = getViewUserRoute.useParams()
    return trpc.getUser.useQuery({
      userInfo,
    })
  },
  setProps: ({ queryResult, checkExists }) => ({
    user: checkExists(queryResult.data.user, 'User not found'),
  }),
  showLoaderOnFetching: false,
  title: ({ user }) => user.id,
})(({ user }) => (
  <Segment title={user.lastName + user.firstName + user.patronymic} description={user.email?.toString()}>
    <div>{user.telephone?.toString()}</div>
    <div>{user.group?.name}</div>
  </Segment>
))
