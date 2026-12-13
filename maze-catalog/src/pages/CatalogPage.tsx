import { ErrorState } from '../components/ErrorState/ErrorState'
import { ShowCard, ShowCardSkeleton } from '../components/ShowCard/ShowCard'
import { ShowGrid, ShowGridItem } from '../components/ShowGrid/ShowGrid'
import { TOP_SHOWS_LIMIT, useTopShows } from '../hooks/useTopShows'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

export function CatalogPage() {
  const { data: shows, isPending, isFetching, refetch } = useTopShows()

  return (
    <main className={`container ${styles.page}`}>
      <div className={styles.intro}>
        <h1 className={styles.title}>{uk.catalog.title}</h1>
        <p className={styles.subtitle}>{uk.catalog.subtitle}</p>
      </div>

      {isPending && (
        <>
          <p role="status" className="visually-hidden">
            {uk.catalog.loading}
          </p>
          <ShowGrid busy>
            {Array.from({ length: TOP_SHOWS_LIMIT }, (_, i) => (
              <ShowGridItem key={i}>
                <ShowCardSkeleton />
              </ShowGridItem>
            ))}
          </ShowGrid>
        </>
      )}

      {/* Помилку показуємо лише без даних: картки з кешу лишаються, навіть якщо оновлення не вдалося. */}
      {!shows && !isPending && (
        <ErrorState
          title={uk.catalog.errorTitle}
          hint={uk.catalog.errorHint}
          retryLabel={uk.catalog.retry}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )}

      {shows && (
        <ShowGrid>
          {shows.map((show) => (
            <ShowGridItem key={show.id}>
              <ShowCard show={show} />
            </ShowGridItem>
          ))}
        </ShowGrid>
      )}
    </main>
  )
}
