import { useParams } from 'react-router-dom'
import { HttpError } from '../api/tvmaze'
import { BackButton } from '../components/BackButton/BackButton'
import { CastList } from '../components/CastList/CastList'
import { BlockErrorFallback, ErrorBoundary } from '../components/ErrorBoundary/ErrorBoundary'
import { EpisodeList } from '../components/EpisodeList/EpisodeList'
import { ErrorState } from '../components/ErrorState/ErrorState'
import { Loader } from '../components/Loader/Loader'
import { Recommendations } from '../components/Recommendations/Recommendations'
import { ShowHero } from '../components/ShowHero/ShowHero'
import { useShowDetails } from '../hooks/useShowDetails'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

export function ShowPage() {
  const { id } = useParams()
  // key: при переході на інший серіал (з рекомендацій) стан сторінки скидається.
  return <ShowPageContent key={id} id={Number(id)} />
}

function ShowPageContent({ id }: { id: number }) {
  const { data: show, isPending, error, isFetching, refetch } = useShowDetails(id)

  // Дані з кешу показуємо, навіть якщо фонове оновлення не вдалося.
  if (!show) {
    if (isPending) {
      return (
        <main className="container">
          <Loader label={uk.show.loading} />
        </main>
      )
    }

    const notFound = error instanceof HttpError && error.status === 404
    return (
      <main className={`container ${styles.page}`}>
        <BackButton />
        <div className={styles.errorBox}>
          {notFound ? (
            <p role="alert" className={styles.message}>
              {uk.show.notFound}
            </p>
          ) : (
            <ErrorState
              title={uk.show.errorTitle}
              hint={uk.show.errorHint}
              retryLabel={uk.show.retry}
              onRetry={() => void refetch()}
              retrying={isFetching}
            />
          )}
        </div>
      </main>
    )
  }

  return (
    <main>
      <ShowHero show={show} />

      <div className={`container ${styles.sections}`}>
        <section aria-labelledby="cast-title">
          <h2 id="cast-title" className={styles.sectionTitle}>
            {uk.show.cast}
          </h2>
          <ErrorBoundary fallback={(reset) => <BlockErrorFallback onRetry={reset} />}>
            <CastList cast={show._embedded.cast} />
          </ErrorBoundary>
        </section>

        <section aria-labelledby="episodes-title">
          <h2 id="episodes-title" className={styles.sectionTitle}>
            {uk.show.episodes}
          </h2>
          <ErrorBoundary fallback={(reset) => <BlockErrorFallback onRetry={reset} />}>
            <EpisodeList seasons={show._embedded.seasons} />
          </ErrorBoundary>
        </section>

        <section aria-labelledby="recommendations-title">
          <h2 id="recommendations-title" className={styles.sectionTitle}>
            {uk.show.recommendations}
          </h2>
          <ErrorBoundary fallback={(reset) => <BlockErrorFallback onRetry={reset} />}>
            <Recommendations show={show} />
          </ErrorBoundary>
        </section>
      </div>
    </main>
  )
}
