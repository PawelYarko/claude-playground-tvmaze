import { Link } from 'react-router-dom'
import type { Show } from '../../api/types'
import { uk } from '../../i18n/uk'
import { formatGenres, getYear } from '../../utils/shows'
import styles from './ShowCard.module.css'

interface ShowCardProps {
  show: Show
}

export function ShowCard({ show }: ShowCardProps) {
  const year = getYear(show.premiered)
  const genres = formatGenres(show.genres)

  return (
    <Link to={`/show/${show.id}`} className={styles.card}>
      <div className={styles.poster}>
        {show.image ? (
          <img
            src={show.image.medium}
            srcSet={`${show.image.medium} 210w, ${show.image.original} 680w`}
            sizes="(min-width: 600px) 240px, 50vw"
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className={styles.noPoster}>{uk.card.noPoster}</span>
        )}
      </div>
      <h2 className={styles.title}>{show.name}</h2>
      {year && <p className={styles.year}>{year}</p>}
      {genres && <p className={styles.genres}>{genres}</p>}
    </Link>
  )
}

/** Заготовка картки на час завантаження. */
export function ShowCardSkeleton() {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      <div className={styles.poster} />
      <div className={`${styles.line} ${styles.lineTitle}`} />
      <div className={`${styles.line} ${styles.lineMeta}`} />
    </div>
  )
}
