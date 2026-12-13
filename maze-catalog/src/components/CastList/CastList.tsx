import { useState } from 'react'
import type { CastMember } from '../../api/types'
import { uk } from '../../i18n/uk'
import styles from './CastList.module.css'

export const CAST_PREVIEW = 12

export function CastList({ cast }: { cast: CastMember[] }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? cast : cast.slice(0, CAST_PREVIEW)

  // Порожній розділ вікно серіалу ховає разом із заголовком.
  if (cast.length === 0) return null

  return (
    <>
      <ul className={styles.list}>
        {visible.map(({ person, character }) => (
          <li key={`${person.id}-${character.id}`} className={styles.item}>
            <div className={styles.photo}>
              {person.image ? (
                <img src={person.image.medium} alt="" loading="lazy" decoding="async" />
              ) : (
                <Silhouette />
              )}
            </div>
            <p className={styles.name}>{person.name}</p>
            <p className={styles.character}>{uk.show.castAs(character.name)}</p>
          </li>
        ))}
      </ul>
      {!expanded && cast.length > CAST_PREVIEW && (
        <button type="button" className={styles.more} onClick={() => setExpanded(true)}>
          {uk.show.showAllCast(cast.length)}
        </button>
      )}
    </>
  )
}

function Silhouette() {
  return (
    <svg viewBox="0 0 64 64" className={styles.silhouette} aria-hidden="true">
      <circle cx="32" cy="24" r="12" />
      <path d="M10 60c0-12.15 9.85-22 22-22s22 9.85 22 22z" />
    </svg>
  )
}
