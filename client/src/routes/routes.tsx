import type { RouteObject } from 'react-router-dom'
import { HomePage } from '@/pages/HomePage'
import { DesignPage } from '@/pages/DesignPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/design', element: <DesignPage /> },
  { path: '*', element: <NotFoundPage /> },
]
