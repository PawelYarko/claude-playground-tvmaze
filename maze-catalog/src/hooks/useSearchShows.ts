import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { searchShows } from '../api/tvmaze'

/** Пошук за назвою. Порожній запит не надсилається; попередні результати лишаються, поки йде новий запит. */
export function useSearchShows(query: string) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: ({ signal }) => searchShows(query, signal),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  })
}
