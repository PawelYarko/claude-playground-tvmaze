import styles from './Loader.module.css'

interface LoaderProps {
  label: string
  compact?: boolean
}

/** Спінер із текстом для скрінрідерів. */
export function Loader({ label, compact = false }: LoaderProps) {
  return (
    <div className={compact ? `${styles.loader} ${styles.compact}` : styles.loader} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  )
}
