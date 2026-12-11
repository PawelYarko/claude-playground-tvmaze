export interface Image {
  medium: string
  original: string
}

/** Поля серіалу з TVMaze, які зараз потрібні застосунку. Решта полів додаватиметься за потреби. */
export interface Show {
  id: number
  name: string
  genres: string[]
  premiered: string | null
  rating: { average: number | null }
  image: Image | null
}

export type ShowStatus = 'Running' | 'Ended' | 'To Be Determined' | 'In Development' | (string & {})

export interface CastMember {
  person: { id: number; name: string; image: Image | null }
  character: { id: number; name: string }
}

export interface Episode {
  id: number
  name: string
  season: number
  /** `null` у спецвипусків. */
  number: number | null
  /** `YYYY-MM-DD` або порожній рядок, якщо дата невідома. */
  airdate: string
  runtime: number | null
}

export interface ShowDetails extends Show {
  status: ShowStatus
  ended: string | null
  officialSite: string | null
  /** HTML від TVMaze. */
  summary: string | null
  _embedded: {
    cast: CastMember[]
    episodes: Episode[]
  }
}
