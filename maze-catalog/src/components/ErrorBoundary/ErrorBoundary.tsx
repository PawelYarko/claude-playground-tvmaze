import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { uk } from '../../i18n/uk'
import { ErrorState } from '../ErrorState/ErrorState'
import styles from './ErrorBoundary.module.css'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Що показати замість дітей після збою. `reset` пробує відрендерити їх знову. */
  fallback: (reset: () => void) => ReactNode
}

interface ErrorBoundaryState {
  error: unknown
}

/**
 * Ловить неочікувані помилки рендеру нащадків, щоб збій одного блока не прибирав увесь інтерфейс.
 * Помилки завантаження даних сюди не потрапляють: їх показують самі компоненти.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Render error caught by ErrorBoundary', error, info.componentStack)
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    return this.state.error ? this.props.fallback(this.reset) : this.props.children
  }
}

/** Заміна для одного блока сторінки (актори, епізоди, рекомендації). */
export function BlockErrorFallback({ onRetry }: { onRetry: () => void }) {
  return <ErrorState title={uk.errors.blockTitle} retryLabel={uk.errors.retry} onRetry={onRetry} />
}

/** Заміна для всієї сторінки під шапкою. */
export function PageErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <main className={`container ${styles.page}`}>
      <ErrorState title={uk.errors.pageTitle} retryLabel={uk.errors.retry} onRetry={onRetry} />
      <Link to="/" className={styles.home}>
        {uk.errors.toHome}
      </Link>
    </main>
  )
}

/** Збій у самому каркасі (наприклад, у шапці): повторна спроба перезавантажує застосунок. */
export function RootErrorPage() {
  return <PageErrorFallback onRetry={() => window.location.reload()} />
}
