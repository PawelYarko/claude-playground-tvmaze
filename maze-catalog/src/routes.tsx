import type { RouteObject } from 'react-router-dom'
import { Layout } from './App'
import { RootErrorPage } from './components/ErrorBoundary/ErrorBoundary'
import { CatalogPage } from './pages/CatalogPage'
import { ShowModal } from './components/ShowModal/ShowModal'
import { NotFoundPage } from './pages/NotFoundPage'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RootErrorPage />,
    children: [
      {
        // Вікно серіалу — вкладений маршрут каталогу: каталог лишається під вікном і не перемонтовується.
        path: '/',
        element: <CatalogPage />,
        children: [{ path: 'show/:id', element: <ShowModal /> }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
