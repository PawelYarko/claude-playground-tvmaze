import { Link } from 'react-router-dom'
import { uk } from '../../i18n/uk'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import styles from './Header.module.css'

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} aria-label={uk.homeLink}>
          {uk.appName}
        </Link>
        <ThemeToggle />
      </div>
    </header>
  )
}
