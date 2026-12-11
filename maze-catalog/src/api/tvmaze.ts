import type { Show, ShowDetails } from './types'

export const API_BASE = 'https://api.tvmaze.com'

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, url: string) {
    super(`TVMaze responded ${status} for ${url}`)
    this.name = 'HttpError'
    this.status = status
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${API_BASE}${path}`
  const response = await fetch(url, { signal })
  if (!response.ok) throw new HttpError(response.status, url)
  return (await response.json()) as T
}

/** Сторінка загального списку: до 250 серіалів, відсортованих за id. */
export function getShowsPage(page: number, signal?: AbortSignal): Promise<Show[]> {
  return request<Show[]>(`/shows?page=${page}`, signal)
}

/** Серіал разом з акторами та епізодами одним запитом. */
export function getShowDetails(id: number, signal?: AbortSignal): Promise<ShowDetails> {
  return request<ShowDetails>(`/shows/${id}?embed[]=cast&embed[]=episodes`, signal)
}
