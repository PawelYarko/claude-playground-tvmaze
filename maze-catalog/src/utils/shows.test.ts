import { describe, expect, it } from 'vitest'
import { makeEpisode, makeShow } from '../test/fixtures'
import {
  formatGenres,
  formatYears,
  getYear,
  groupEpisodesBySeason,
  pickSimilar,
  pickTopRated,
} from './shows'

describe('pickSimilar', () => {
  const current = { id: 1, genres: ['Drama', 'Crime', 'Thriller'] }
  const pool = [
    makeShow({ id: 1, genres: ['Drama', 'Crime', 'Thriller'], rating: { average: 9.9 } }),
    makeShow({ id: 2, genres: ['Drama'], rating: { average: 9.5 } }),
    makeShow({ id: 3, genres: ['Drama', 'Crime'], rating: { average: 7 } }),
    makeShow({ id: 4, genres: ['Drama', 'Crime'], rating: { average: 8 } }),
    makeShow({ id: 5, genres: ['Comedy'], rating: { average: 9.8 } }),
    makeShow({ id: 6, genres: ['Comedy'], rating: { average: 6 } }),
    makeShow({ id: 7, genres: ['Crime'], image: null, rating: { average: 9.9 } }),
  ]

  it('orders by shared genres, then by rating, and skips the show itself and shows without a poster', () => {
    expect(pickSimilar(current, pool, 3).map((s) => s.id)).toEqual([4, 3, 2])
  })

  it('fills up to the limit with the top-rated remaining shows', () => {
    expect(pickSimilar(current, pool, 5).map((s) => s.id)).toEqual([4, 3, 2, 5, 6])
  })

  it('falls back to top-rated shows when the show has no genres', () => {
    expect(pickSimilar({ id: 1, genres: [] }, pool, 2).map((s) => s.id)).toEqual([5, 2])
  })
})

describe('formatYears', () => {
  it('shows a range for an ended show', () => {
    expect(formatYears({ premiered: '2008-01-20', ended: '2013-09-29', status: 'Ended' })).toBe(
      '2008–2013',
    )
  })

  it('shows "нині" for a running show', () => {
    expect(formatYears({ premiered: '2019-01-01', ended: null, status: 'Running' })).toBe(
      '2019–нині',
    )
  })

  it('shows one year when the show ended the same year or has no end date', () => {
    expect(formatYears({ premiered: '2010-01-01', ended: '2010-06-01', status: 'Ended' })).toBe(
      '2010',
    )
    expect(formatYears({ premiered: '2010-01-01', ended: null, status: 'Ended' })).toBe('2010')
  })

  it('returns null without a premiere', () => {
    expect(formatYears({ premiered: null, ended: null, status: 'Ended' })).toBeNull()
  })
})

describe('groupEpisodesBySeason', () => {
  it('groups episodes by season in ascending order', () => {
    const groups = groupEpisodesBySeason([
      makeEpisode({ id: 3, season: 2 }),
      makeEpisode({ id: 1, season: 1 }),
      makeEpisode({ id: 2, season: 1 }),
    ])
    expect(groups.map((g) => [g.season, g.episodes.map((e) => e.id)])).toEqual([
      [1, [1, 2]],
      [2, [3]],
    ])
  })
})

describe('pickTopRated', () => {
  it('sorts by rating from highest and keeps at most `limit` shows', () => {
    const shows = [7.1, 9.2, 8.4, 6.0].map((average, i) =>
      makeShow({ id: i + 1, rating: { average } }),
    )
    expect(pickTopRated(shows, 3).map((s) => s.rating.average)).toEqual([9.2, 8.4, 7.1])
  })

  it('skips shows without a poster or a rating', () => {
    const shows = [
      makeShow({ id: 1, image: null, rating: { average: 9.9 } }),
      makeShow({ id: 2, rating: { average: null } }),
      makeShow({ id: 3, rating: { average: 5 } }),
    ]
    expect(pickTopRated(shows, 20).map((s) => s.id)).toEqual([3])
  })

  it('does not mutate the input array', () => {
    const shows = [makeShow({ id: 1, rating: { average: 1 } }), makeShow({ id: 2 })]
    pickTopRated(shows, 20)
    expect(shows.map((s) => s.id)).toEqual([1, 2])
  })
})

describe('getYear', () => {
  it('returns the year of the premiere', () => {
    expect(getYear('2008-01-20')).toBe('2008')
  })

  it('returns null without a date', () => {
    expect(getYear(null)).toBeNull()
  })
})

describe('formatGenres', () => {
  it('joins at most two genres', () => {
    expect(formatGenres(['Drama', 'Crime', 'Thriller'])).toBe('Drama · Crime')
  })

  it('returns an empty string without genres', () => {
    expect(formatGenres([])).toBe('')
  })
})
