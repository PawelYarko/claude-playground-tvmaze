import '@fontsource-variable/inter'
import './styles/theme.css'
import './styles/global.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import { ZodError } from 'zod'
import { HttpError } from './api/tvmaze'
import { routes } from './routes'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Повторюємо лише мережеві збої та помилки сервера. 4xx і некоректну відповідь
      // (ZodError) повтором не виправити.
      retry: (failureCount, error) =>
        failureCount < 2 &&
        !(error instanceof HttpError && error.status < 500) &&
        !(error instanceof ZodError),
    },
  },
})

const router = createHashRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
