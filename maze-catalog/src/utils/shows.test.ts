import { describe, expect, it } from 'vitest'
import { makeShow } from '../test/fixtures'
import { formatGenres, getYear, pickTopRated } from './shows'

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
