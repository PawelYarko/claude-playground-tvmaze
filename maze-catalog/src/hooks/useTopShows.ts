import { useQuery } from '@tanstack/react-query'
import { getShowsPage } from '../api/tvmaze'
import { pickTopRated } from '../utils/shows'

export const TOP_SHOWS_LIMIT = 20

/** 20 серіалів із найвищим рейтингом із першої сторінки /shows. */
export function useTopShows() {
  return useQuery({
    queryKey: ['shows', 'top', TOP_SHOWS_LIMIT],
    queryFn: async ({ signal }) => pickTopRated(await getShowsPage(0, signal), TOP_SHOWS_LIMIT),
  })
}
