import { useQuery } from '@tanstack/react-query'
import { getShowsPage } from '../api/tvmaze'
import type { Show } from '../api/types'
import { pickTopRated } from '../utils/shows'

export const TOP_SHOWS_LIMIT = 20

/** Перша сторінка /shows. Спільний кеш для головної та рекомендацій: запит іде один раз. */
export function useFirstShowsPage<T>(select: (shows: Show[]) => T) {
  return useQuery({
    queryKey: ['shows', 'page', 0],
    queryFn: ({ signal }) => getShowsPage(0, signal),
    select,
  })
}

const selectTop = (shows: Show[]) => pickTopRated(shows, TOP_SHOWS_LIMIT)

/** 20 серіалів із найвищим рейтингом із першої сторінки /shows. */
export function useTopShows() {
  return useFirstShowsPage(selectTop)
}
