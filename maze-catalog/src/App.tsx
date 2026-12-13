import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router-dom'
import { ErrorBoundary, PageErrorFallback } from './components/ErrorBoundary/ErrorBoundary'
import { Header } from './components/Header/Header'

/** Спільний каркас: шапка завжди лишається, сторінка під нею має власний error boundary. */
export function Layout() {
  const { pathname } = useLocation()
  // Адреса сторінки під шапкою. Для каталогу з вікном серіалу (`/show/:id`) це `/`,
  // тож відкриття вікна не перемонтовує каталог.
  const pagePath = useMatches()[1]?.pathname ?? pathname
  return (
    <>
      {/* Нова сторінка відкривається згори; «Назад»/«Вперед» повертають збережену позицію. */}
      <ScrollRestoration />
      <Header />
      {/* key: перехід на іншу сторінку скидає стан помилки. */}
      <ErrorBoundary key={pagePath} fallback={(reset) => <PageErrorFallback onRetry={reset} />}>
        <Outlet />
      </ErrorBoundary>
    </>
  )
}
