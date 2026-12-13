import type { CastMember, Episode, Season, Show, ShowDetails } from '../api/types'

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

export function makeCast(count: number): CastMember[] {
  return Array.from({ length: count }, (_, i) => ({
    person: {
      id: i + 1,
      name: `Actor ${i + 1}`,
      image: i === 0 ? null : { medium: `p${i}.jpg`, original: `p${i}.jpg` },
    },
    character: { id: 100 + i, name: `Character ${i + 1}` },
  }))
}

export function makeEpisode(overrides: Partial<Episode> = {}): Episode {
  return {
    id: 1,
    name: 'Pilot',
    season: 1,
    number: 1,
    airdate: '2008-01-20',
    runtime: 58,
    ...overrides,
  }
}

/** Сезони Breaking Bad у фікстурі: у другого сезону TVMaze не вказав кількість епізодів. */
export const SEASONS: Season[] = [
  { id: 753, number: 1, episodeOrder: 2 },
  { id: 754, number: 2, episodeOrder: null },
]

/** Епізоди за id сезону — так їх віддає `/seasons/:id/episodes`. */
export const SEASON_EPISODES: Record<number, Episode[]> = {
  753: [
    makeEpisode({ id: 1, season: 1, number: 1, name: 'Pilot' }),
    makeEpisode({
      id: 2,
      season: 1,
      number: 2,
      name: "Cat's in the Bag...",
      airdate: '2008-01-27',
    }),
  ],
  754: [makeEpisode({ id: 3, season: 2, number: 1, name: 'Seven Thirty-Seven' })],
}

export function makeShowDetails(overrides: Partial<ShowDetails> = {}): ShowDetails {
  return {
    ...makeShow({ id: 169, name: 'Breaking Bad' }),
    rating: { average: 9.2 },
    status: 'Ended',
    ended: '2013-09-29',
    officialSite: 'https://www.amc.com/shows/breaking-bad',
    summary: '<p><b>Breaking Bad</b> follows Walter White.</p>',
    _embedded: {
      cast: makeCast(14),
      seasons: SEASONS,
    },
    ...overrides,
  }
}
