import type { ReactNode } from 'react'
import styles from './ShowGrid.module.css'

interface ShowGridProps {
  children: ReactNode
  busy?: boolean
  /** Рівно 3 колонки (рекомендації у вікні серіалу). Без нього колонок стільки, скільки вміщується. */
  columns?: 3
}

export function ShowGrid({ children, busy = false, columns }: ShowGridProps) {
  return (
    <ul className={columns === 3 ? `${styles.grid} ${styles.three}` : styles.grid} aria-busy={busy}>
      {children}
    </ul>
  )
}

export function ShowGridItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>
}
