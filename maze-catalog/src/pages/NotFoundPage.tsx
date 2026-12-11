import { Link } from 'react-router-dom'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

export function NotFoundPage() {
  return (
    <main className={`container ${styles.page}`}>
      <h1 className={styles.title}>{uk.notFound.title}</h1>
      <Link to="/" className={styles.back}>
        {uk.notFound.toHome}
      </Link>
    </main>
  )
}
