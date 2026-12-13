import { useState } from 'react'
import { applyTheme, getTheme, type Theme } from '../theme/theme'

/** Поточна тема і перемикання між світлою та темною. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getTheme)

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return { theme, toggle }
}
