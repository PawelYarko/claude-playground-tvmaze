import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ErrorBoundary, PageErrorFallback } from './components/ErrorBoundary/ErrorBoundary'
import { Header } from './components/Header/Header'

/** Спільний каркас: шапка завжди лишається, сторінка під нею має власний error boundary. */
export function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      {/* Нова сторінка відкривається згори; «Назад»/«Вперед» повертають збережену позицію. */}
      <ScrollRestoration />
      <Header />
      {/* key: перехід на іншу сторінку скидає стан помилки. */}
      <ErrorBoundary key={pathname} fallback={(reset) => <PageErrorFallback onRetry={reset} />}>
        <Outlet />
      </ErrorBoundary>
    </>
  )
}
