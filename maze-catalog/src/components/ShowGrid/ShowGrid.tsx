import type { ReactNode } from 'react'
import styles from './ShowGrid.module.css'

interface ShowGridProps {
  children: ReactNode
  busy?: boolean
}

export function ShowGrid({ children, busy = false }: ShowGridProps) {
  return (
    <ul className={styles.grid} aria-busy={busy}>
      {children}
    </ul>
  )
}

export function ShowGridItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>
}
