import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { getSeasonEpisodes, getShowDetails } from '../api/tvmaze'
import type { Show } from '../api/types'
import { pickSimilar } from '../utils/shows'
import { useFirstShowsPage } from './useTopShows'

export const RECOMMENDATIONS_LIMIT = 6

export function useShowDetails(id: number) {
  return useQuery({
    queryKey: ['show', id],
    queryFn: ({ signal }) => getShowDetails(id, signal),
  })
}

/** Епізоди одного сезону. Запит іде лише тоді, коли сезон розгорнуто (компонент змонтовано). */
export function useSeasonEpisodes(seasonId: number) {
  return useQuery({
    queryKey: ['season', seasonId, 'episodes'],
    queryFn: ({ signal }) => getSeasonEpisodes(seasonId, signal),
  })
}

/** 6 схожих за жанром серіалів із першої сторінки /shows (той самий кеш, що й на головній). */
export function useRecommendations(current: Pick<Show, 'id' | 'genres'>) {
  const { id } = current
  // Жанри порівнюємо за вмістом, щоб не перераховувати рекомендації на кожен рендер.
  const genresKey = current.genres.join('|')
  const select = useCallback(
    (shows: Show[]) =>
      pickSimilar(
        { id, genres: genresKey ? genresKey.split('|') : [] },
        shows,
        RECOMMENDATIONS_LIMIT,
      ),
    [id, genresKey],
  )
  return useFirstShowsPage(select)
}
