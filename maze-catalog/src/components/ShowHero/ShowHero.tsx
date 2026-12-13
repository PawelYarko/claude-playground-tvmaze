import type { ShowDetails } from '../../api/types'
import { uk } from '../../i18n/uk'
import { safeHttpUrl, sanitizeSummary } from '../../utils/html'
import { formatYears } from '../../utils/shows'
import { BackButton } from '../BackButton/BackButton'
import styles from './ShowHero.module.css'

const HIGH_RATING = 8

export function ShowHero({ show }: { show: ShowDetails }) {
  const years = formatYears(show)
  const status = uk.show.status[show.status] ?? show.status
  const rating = show.rating.average
  const summary = sanitizeSummary(show.summary)
  const officialSite = safeHttpUrl(show.officialSite)

  return (
    <section className={styles.hero}>
      {show.image && (
        <div
          className={styles.backdrop}
          style={{ backgroundImage: `url("${show.image.original}")` }}
          aria-hidden="true"
        />
      )}

      <div className={`container ${styles.inner}`}>
        <BackButton />

        <div className={styles.layout}>
          <div className={styles.poster}>
            {show.image ? (
              <img src={show.image.original} alt={show.name} />
            ) : (
              <span className={styles.noPoster}>{uk.card.noPoster}</span>
            )}
          </div>

          <div className={styles.info}>
            <h1 className={styles.title}>{show.name}</h1>

            <p className={styles.meta}>
              {years && <span>{years}</span>}
              {status && (
                <span className={show.status === 'Running' ? styles.live : undefined}>
                  {status}
                </span>
              )}
            </p>

            {rating !== null && (
              <p
                className={
                  rating >= HIGH_RATING ? `${styles.rating} ${styles.high}` : styles.rating
                }
                aria-label={uk.show.ratingLabel(rating)}
              >
                <span aria-hidden="true">★</span> {rating}
                <span className={styles.outOf}> / 10</span>
              </p>
            )}

            {show.genres.length > 0 && (
              <ul className={styles.genres}>
                {show.genres.map((genre) => (
                  <li key={genre}>{genre}</li>
                ))}
              </ul>
            )}

            {summary ? (
              <div className={styles.summary} dangerouslySetInnerHTML={{ __html: summary }} />
            ) : (
              <p className={styles.summary}>{uk.show.noDescription}</p>
            )}

            {officialSite && (
              <a
                className={styles.site}
                href={officialSite}
                target="_blank"
                rel="noopener noreferrer"
              >
                {uk.show.officialSite} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
