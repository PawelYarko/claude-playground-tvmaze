export type Theme = 'light' | 'dark'

/** Ключ у localStorage. Той самий ключ читає inline-скрипт в index.html до запуску React. */
export const THEME_STORAGE_KEY = 'maze-theme'

const THEME_COLOR: Record<Theme, string> = { dark: '#000000', light: '#ffffff' }

/** Поточна тема з атрибута data-theme на <html>. Його ставить inline-скрипт в index.html. */
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

/** Ставить тему на сторінці й запам'ятовує її. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Сховище недоступне (наприклад, заборонене в налаштуваннях браузера):
    // тема діє до перезавантаження сторінки.
  }
}
