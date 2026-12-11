import type { Show } from '../../api/types'
import { useRecommendations } from '../../hooks/useShowDetails'
import { uk } from '../../i18n/uk'
import { Loader } from '../Loader/Loader'
import { ShowCard } from '../ShowCard/ShowCard'
import { ShowGrid, ShowGridItem } from '../ShowGrid/ShowGrid'
import styles from './Recommendations.module.css'

/** Схожі за жанром серіали. Завантажуються окремо від самої сторінки серіалу. */
export function Recommendations({ show }: { show: Pick<Show, 'id' | 'genres'> }) {
  const { data: shows, isPending, isError } = useRecommendations(show)

  if (isPending) return <Loader label={uk.show.recommendationsLoading} compact />
  if (isError) return <p className={styles.error}>{uk.show.recommendationsError}</p>
  if (shows.length === 0) return null

  return (
    <ShowGrid>
      {shows.map((item) => (
        <ShowGridItem key={item.id}>
          <ShowCard show={item} />
        </ShowGridItem>
      ))}
    </ShowGrid>
  )
}
