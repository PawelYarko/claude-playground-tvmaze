import { useId } from 'react'
import { uk } from '../../i18n/uk'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const id = useId()
  return (
    <div className={styles.search} role="search">
      <label htmlFor={id} className="visually-hidden">
        {uk.search.label}
      </label>
      <input
        id={id}
        type="search"
        className={styles.input}
        placeholder={uk.search.placeholder}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
