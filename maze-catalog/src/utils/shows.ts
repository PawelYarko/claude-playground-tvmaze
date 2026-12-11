import type { Show } from '../api/types'

/** Серіали з постером і рейтингом, від найвищого рейтингу до найнижчого, не більше `limit`. */
export function pickTopRated(shows: Show[], limit: number): Show[] {
  return shows
    .filter((show) => show.image !== null && show.rating.average !== null)
    .sort((a, b) => (b.rating.average ?? 0) - (a.rating.average ?? 0))
    .slice(0, limit)
}

/** Рік прем'єри з дати `YYYY-MM-DD` або `null`, якщо дати немає. */
export function getYear(premiered: string | null): string | null {
  return premiered ? premiered.slice(0, 4) : null
}

/** Перші `max` жанрів через « · ». Порожній рядок, якщо жанрів немає. */
export function formatGenres(genres: string[], max = 2): string {
  return genres.slice(0, max).join(' · ')
}
