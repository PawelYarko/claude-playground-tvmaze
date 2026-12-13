import { describe, expect, it } from 'vitest'
import { makeCast, makeShow, makeShowDetails } from '../test/fixtures'
import {
  EpisodeListSchema,
  SearchResultListSchema,
  ShowDetailsSchema,
  ShowListSchema,
  ShowSchema,
} from './schemas'

describe('ShowSchema', () => {
  it('keeps a valid show and strips unknown fields', () => {
    const parsed = ShowSchema.parse({ ...makeShow({ id: 1 }), url: 'https://tvmaze.com/x' })
    expect(parsed).toEqual(makeShow({ id: 1 }))
  })

  it('turns invalid optional fields into null or an empty list', () => {
    const parsed = ShowSchema.parse({
      id: 1,
      name: 'Show',
      genres: 'Drama',
      premiered: '2008-13-45',
      rating: { average: 'nine' },
      image: { medium: 42 },
    })
    expect(parsed).toEqual({
      id: 1,
      name: 'Show',
      genres: [],
      premiered: null,
      rating: { average: null },
      image: null,
    })
  })

  it('fills missing optional fields', () => {
    expect(ShowSchema.parse({ id: 1, name: 'Show' })).toMatchObject({
      genres: [],
      premiered: null,
      rating: { average: null },
      image: null,
    })
  })

  it('rejects a show without a valid id or name', () => {
    expect(ShowSchema.safeParse({ name: 'Show' }).success).toBe(false)
    expect(ShowSchema.safeParse({ id: 1 }).success).toBe(false)
  })

  it('rejects an empty or blank name and trims the rest', () => {
    expect(ShowSchema.safeParse({ id: 1, name: '' }).success).toBe(false)
    expect(ShowSchema.safeParse({ id: 1, name: '   ' }).success).toBe(false)
    expect(ShowSchema.parse({ id: 1, name: '  Lost ' }).name).toBe('Lost')
  })

  it('drops empty genres and treats an image with an empty URL as missing', () => {
    const parsed = ShowSchema.parse({
      id: 1,
      name: 'Show',
      genres: ['Drama', '', ' '],
      image: { medium: '', original: '' },
    })
    expect(parsed.genres).toEqual(['Drama'])
    expect(parsed.image).toBeNull()
  })
})

describe('ShowListSchema', () => {
  it('drops invalid shows and keeps the rest', () => {
    const parsed = ShowListSchema.parse([
      makeShow({ id: 1 }),
      { name: 'no id' },
      makeShow({ id: 2 }),
    ])
    expect(parsed.map((s) => s.id)).toEqual([1, 2])
  })

  it('rejects a response that is not a list', () => {
    expect(ShowListSchema.safeParse({ message: 'oops' }).success).toBe(false)
  })
})

describe('ShowDetailsSchema', () => {
  it('soft-fails optional details and drops invalid cast and seasons', () => {
    const parsed = ShowDetailsSchema.parse({
      ...makeShowDetails(),
      status: 7,
      officialSite: { url: 'x' },
      summary: null,
      _embedded: {
        cast: [...makeCast(2), { person: { name: 'no id' } }],
        seasons: [{ id: 1, number: 1, episodeOrder: -3 }, { id: 2 }],
      },
    })
    expect(parsed.status).toBe('')
    expect(parsed.officialSite).toBeNull()
    expect(parsed.summary).toBeNull()
    expect(parsed._embedded.cast).toHaveLength(2)
    expect(parsed._embedded.seasons).toEqual([{ id: 1, number: 1, episodeOrder: null }])
  })

  it('drops cast members with an empty actor or character name', () => {
    const [first, second, third] = makeCast(3)
    const parsed = ShowDetailsSchema.parse({
      ...makeShowDetails(),
      _embedded: {
        cast: [
          first,
          { ...second, character: { ...second.character, name: '' } },
          { ...third, person: { ...third.person, name: ' ' } },
        ],
        seasons: [],
      },
    })
    expect(parsed._embedded.cast).toEqual([first])
  })

  it('uses empty cast and seasons when _embedded is missing', () => {
    const { _embedded: _, ...rest } = makeShowDetails()
    expect(ShowDetailsSchema.parse(rest)._embedded).toEqual({ cast: [], seasons: [] })
  })
})

describe('EpisodeListSchema', () => {
  it('turns an empty or invalid airdate into null', () => {
    const base = { id: 1, name: 'Pilot', season: 1, number: 1, runtime: 60 }
    const parsed = EpisodeListSchema.parse([
      { ...base, id: 1, airdate: '' },
      { ...base, id: 2, airdate: '2008-01' },
      { ...base, id: 3, airdate: '2008-01-20' },
    ])
    expect(parsed.map((e) => e.airdate)).toEqual([null, null, '2008-01-20'])
  })

  it('drops episodes with an empty name', () => {
    const base = { name: 'Pilot', season: 1, number: 1, airdate: null, runtime: 60 }
    const parsed = EpisodeListSchema.parse([
      { ...base, id: 1 },
      { ...base, id: 2, name: '' },
      { ...base, id: 3, name: '  ' },
    ])
    expect(parsed.map((e) => e.id)).toEqual([1])
  })
})

describe('SearchResultListSchema', () => {
  it('keeps the show of each result and drops invalid results', () => {
    const parsed = SearchResultListSchema.parse([
      { score: 0.9, show: makeShow({ id: 1 }) },
      { score: 0.8, show: { name: 'No id' } },
      { score: 0.7 },
      { score: 0.6, show: makeShow({ id: 2 }) },
    ])
    expect(parsed.map((result) => result.show)).toEqual([makeShow({ id: 1 }), makeShow({ id: 2 })])
  })
})
