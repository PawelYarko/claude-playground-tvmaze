import { Link } from 'react-router-dom'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

/** Тимчасова заглушка: детальна сторінка буде окремим кроком. */
export function ShowPage() {
  return (
    <main className={`container ${styles.page}`}>
      <h1 className={styles.title}>{uk.show.soon}</h1>
      <Link to="/" className={styles.back}>
        {uk.show.back}
      </Link>
    </main>
  )
}
