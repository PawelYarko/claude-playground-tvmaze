import type { z } from 'zod'
import { EpisodeListSchema, ShowDetailsSchema, ShowListSchema } from './schemas'
import type { Episode, Show, ShowDetails } from './types'

export const API_BASE = 'https://api.tvmaze.com'

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, url: string) {
    super(`TVMaze responded ${status} for ${url}`)
    this.name = 'HttpError'
    this.status = status
  }
}

/** Запит до TVMaze з перевіркою JSON. Некоректна відповідь кидає `ZodError`. */
async function request<S extends z.ZodType>(
  path: string,
  schema: S,
  signal?: AbortSignal,
): Promise<z.output<S>> {
  const url = `${API_BASE}${path}`
  const response = await fetch(url, { signal })
  if (!response.ok) throw new HttpError(response.status, url)
  return schema.parse(await response.json())
}

/** Сторінка загального списку: до 250 серіалів, відсортованих за id. */
export function getShowsPage(page: number, signal?: AbortSignal): Promise<Show[]> {
  return request(`/shows?page=${page}`, ShowListSchema, signal)
}

/** Серіал разом з акторами та списком сезонів одним запитом. Епізоди — окремо, по сезонах. */
export function getShowDetails(id: number, signal?: AbortSignal): Promise<ShowDetails> {
  return request(`/shows/${id}?embed[]=cast&embed[]=seasons`, ShowDetailsSchema, signal)
}

/** Епізоди одного сезону (за id сезону з TVMaze, не за його номером). */
export function getSeasonEpisodes(seasonId: number, signal?: AbortSignal): Promise<Episode[]> {
  return request(`/seasons/${seasonId}/episodes`, EpisodeListSchema, signal)
}
