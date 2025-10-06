import { Link, Outlet } from 'react-router-dom'
import { getAllUsersRoute } from '../../lib/routes'
import css from './index.module.scss'
import Logo from '../../assets/images/logo.svg?react'
import { createRef } from 'react'

export const layoutContentElRef = createRef<HTMLDivElement>()

export const Layout = () => {
  return (
    <div className={css.layout}>
      <div className={css.navigation}>
        <Link to={getAllUsersRoute()}>
          <Logo className={css.logo} />
        </Link>
      </div>
      <div className={css.content} ref={layoutContentElRef}>
        <Outlet />
      </div>{' '}
    </div>
  )
}
