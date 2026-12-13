import type { Show } from '../../api/types'
import { useRecommendations } from '../../hooks/useShowDetails'
import { uk } from '../../i18n/uk'
import { ErrorState } from '../ErrorState/ErrorState'
import { Loader } from '../Loader/Loader'
import { ShowCard } from '../ShowCard/ShowCard'
import { ShowGrid, ShowGridItem } from '../ShowGrid/ShowGrid'

/**
 * Схожі за жанром серіали. Завантажуються окремо від самого серіалу.
 * Клік по картці замінює вміст вікна серіалу, а не додає запис в історію.
 */
export function Recommendations({ show }: { show: Pick<Show, 'id' | 'genres'> }) {
  const { data: shows, isPending, isFetching, refetch } = useRecommendations(show)

  // Дані з кешу показуємо, навіть якщо фонове оновлення не вдалося.
  if (!shows) {
    if (isPending) return <Loader label={uk.show.recommendationsLoading} compact />
    return (
      <ErrorState
        title={uk.show.recommendationsError}
        retryLabel={uk.show.retry}
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }

  if (shows.length === 0) return null

  return (
    <ShowGrid columns={3}>
      {shows.map((item) => (
        <ShowGridItem key={item.id}>
          <ShowCard show={item} replace />
        </ShowGridItem>
      ))}
    </ShowGrid>
  )
}
