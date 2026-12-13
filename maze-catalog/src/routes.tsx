import type { RouteObject } from 'react-router-dom'
import { Layout } from './App'
import { RootErrorPage } from './components/ErrorBoundary/ErrorBoundary'
import { CatalogPage } from './pages/CatalogPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ShowPage } from './pages/ShowPage'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RootErrorPage />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: 'show/:id', element: <ShowPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
