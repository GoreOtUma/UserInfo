import { pgr } from '../utils/pumpGetRoute'

export const getAllUsersRoute = pgr(() => '/')

export const getViewUserRoute = pgr({ userInfo: true }, ({ userInfo }) => `/users/${userInfo}`)
