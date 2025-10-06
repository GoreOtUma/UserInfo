import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import * as routes from './lib/routes'
import { TrpcProvider } from './lib/trpc'
import { AllUsersPage } from './pages/AllUsersPage'
import { ViewUserPage } from './pages/ViewUserPage'
import './styles/global.scss'
import { HeadProvider } from 'react-head'
import { NotFoundPage } from './pages/other/NotFoundPage'

export const App = () => {
  return (
    <HeadProvider>
      <TrpcProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path={routes.getAllUsersRoute.definition} element={<AllUsersPage />} />
              <Route path={routes.getViewUserRoute.definition} element={<ViewUserPage />} />
              <Route path='*' element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TrpcProvider>
    </HeadProvider>
  )
}
