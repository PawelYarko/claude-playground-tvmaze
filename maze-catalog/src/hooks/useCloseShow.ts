import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** Позначка в `history.state`: вікно серіалу відкрили кліком у каталозі, а не за прямим посиланням. */
export const FROM_CATALOG_STATE = { fromCatalog: true }

export function isFromCatalog(state: unknown) {
  return typeof state === 'object' && state !== null && 'fromCatalog' in state
}

/**
 * Закриває вікно серіалу. Відкрите з каталогу — крок назад в історії (каталог на тій самій позиції).
 * Відкрите за прямим посиланням — перехід до каталогу з тим самим `?q=` замість поточного запису.
 */
export function useCloseShow() {
  const navigate = useNavigate()
  const location = useLocation()
  // Два закриття поспіль (наприклад, Escape двічі) не мають зробити два кроки назад.
  const closing = useRef(false)
  // Нова адреса — попереднє закриття завершилося. Якщо вікно лишилося (крок назад привів
  // на інший серіал), наступне закриття має знову працювати.
  useEffect(() => {
    closing.current = false
  }, [location.key])

  return () => {
    if (closing.current) return
    closing.current = true
    if (isFromCatalog(location.state)) {
      void navigate(-1)
    } else {
      void navigate(
        { pathname: '/', search: location.search },
        { replace: true, preventScrollReset: true },
      )
    }
  }
}
