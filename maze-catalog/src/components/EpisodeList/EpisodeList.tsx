import type { Episode } from '../../api/types'
import { uk } from '../../i18n/uk'
import { groupEpisodesBySeason } from '../../utils/shows'
import styles from './EpisodeList.module.css'

export function EpisodeList({ episodes }: { episodes: Episode[] }) {
  const seasons = groupEpisodesBySeason(episodes)

  if (seasons.length === 0) return <p className={styles.empty}>{uk.show.noEpisodes}</p>

  return (
    <div className={styles.seasons}>
      {seasons.map(({ season, episodes: list }, index) => (
        <details key={season} className={styles.season} open={index === 0}>
          <summary className={styles.summary}>
            <span className={styles.seasonTitle}>{uk.show.season(season)}</span>
            <span className={styles.count}>{uk.show.episodeCount(list.length)}</span>
          </summary>
          <ol className={styles.episodes}>
            {list.map((episode) => (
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
                <span className={styles.details}>
                  {[
                    episode.airdate ? uk.formatDate(episode.airdate) : null,
                    episode.runtime ? uk.show.minutes(episode.runtime) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  )
}
