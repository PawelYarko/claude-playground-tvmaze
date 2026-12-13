import { useState } from 'react'
import type { Season } from '../../api/types'
import { useSeasonEpisodes } from '../../hooks/useShowDetails'
import { uk } from '../../i18n/uk'
import { ErrorState } from '../ErrorState/ErrorState'
import { Loader } from '../Loader/Loader'
import styles from './EpisodeList.module.css'

/**
 * Сезони серіалу. Епізоди завантажуються окремим запитом лише для розгорнутого сезону:
 * у довгих серіалів їх тисячі, і тягнути всі одразу немає сенсу.
 */
export function EpisodeList({ seasons }: { seasons: Season[] }) {
  const sorted = [...seasons].sort((a, b) => a.number - b.number)
  const [openSeasons, setOpenSeasons] = useState<ReadonlySet<number>>(
    () => new Set(sorted.length > 0 ? [sorted[0].id] : []),
  )

  const handleToggle = (seasonId: number, open: boolean) => {
    setOpenSeasons((prev) => {
      if (prev.has(seasonId) === open) return prev
      const next = new Set(prev)
      if (open) next.add(seasonId)
      else next.delete(seasonId)
      return next
    })
  }

  // Порожній розділ вікно серіалу ховає разом із заголовком.
  if (sorted.length === 0) return null

  return (
    <div className={styles.seasons}>
      {sorted.map((season) => {
        const isOpen = openSeasons.has(season.id)
        return (
          <details
            key={season.id}
            className={styles.season}
            open={isOpen}
            onToggle={(event) => handleToggle(season.id, event.currentTarget.open)}
          >
            <summary className={styles.summary}>
              <span className={styles.seasonTitle}>{uk.show.season(season.number)}</span>
              {season.episodeOrder !== null && (
                <span className={styles.count}>{uk.show.episodeCount(season.episodeOrder)}</span>
              )}
            </summary>
            {isOpen && <SeasonEpisodes seasonId={season.id} />}
          </details>
        )
      })}
    </div>
  )
}

function SeasonEpisodes({ seasonId }: { seasonId: number }) {
  const { data: episodes, isPending, isFetching, refetch } = useSeasonEpisodes(seasonId)

  // Дані з кешу показуємо, навіть якщо фонове оновлення не вдалося.
  if (!episodes) {
    if (isPending) return <Loader label={uk.show.episodesLoading} compact />
    return (
      <div className={styles.error}>
        <ErrorState
          title={uk.show.episodesError}
          retryLabel={uk.show.retry}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      </div>
    )
  }

  if (episodes.length === 0) return <p className={styles.emptySeason}>{uk.show.noEpisodes}</p>

  return (
    <ol className={styles.episodes}>
      {episodes.map((episode) => {
        const details = [
          episode.airdate ? uk.formatDate(episode.airdate) : null,
          episode.runtime ? uk.show.minutes(episode.runtime) : null,
        ]
          .filter(Boolean)
          .join(' · ')
        return (
          <li key={episode.id} className={styles.episode}>
            <span className={styles.number}>
              {episode.number !== null ? `${episode.number}.` : ''}
            </span>
            <span className={styles.name}>
              {episode.name}
              {episode.number === null && (
                <span className={styles.special}> · {uk.show.special}</span>
              )}
            </span>
            {details && <span className={styles.details}>{details}</span>}
          </li>
        )
      })}
    </ol>
  )
}
