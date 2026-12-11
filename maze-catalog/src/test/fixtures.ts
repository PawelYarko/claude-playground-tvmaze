import type { Show } from '../api/types'

export function makeShow(overrides: Partial<Show> = {}): Show {
  const id = overrides.id ?? 1
  return {
    id,
    name: `Show ${id}`,
    genres: ['Drama', 'Crime', 'Thriller'],
    premiered: '2008-01-20',
    rating: { average: 8 },
    image: {
      medium: `https://static.tvmaze.com/medium/${id}.jpg`,
      original: `https://static.tvmaze.com/original/${id}.jpg`,
    },
    ...overrides,
  }
}
