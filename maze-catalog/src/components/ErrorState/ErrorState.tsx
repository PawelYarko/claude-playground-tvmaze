import styles from './ErrorState.module.css'

interface ErrorStateProps {
  title: string
  hint?: string
  retryLabel: string
  onRetry: () => void
  retrying?: boolean
}

export function ErrorState({
  title,
  hint,
  retryLabel,
  onRetry,
  retrying = false,
}: ErrorStateProps) {
  return (
    <div className={styles.error} role="alert">
      <h2 className={styles.title}>{title}</h2>
      {hint && <p className={styles.hint}>{hint}</p>}
      <button type="button" className={styles.button} onClick={onRetry} disabled={retrying}>
        {retryLabel}
      </button>
    </div>
  )
}
