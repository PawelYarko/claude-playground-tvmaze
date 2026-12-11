import type { Episode, Show } from '../api/types'

const byRatingDesc = (a: Show, b: Show) => (b.rating.average ?? 0) - (a.rating.average ?? 0)

/** Серіали з постером і рейтингом, від найвищого рейтингу до найнижчого, не більше `limit`. */
export function pickTopRated(shows: Show[], limit: number): Show[] {
  return shows
    .filter((show) => show.image !== null && show.rating.average !== null)
    .sort(byRatingDesc)
    .slice(0, limit)
}

/**
 * Схожі серіали для рекомендацій: спершу ті, у кого більше спільних жанрів, за рівності — вищий рейтинг.
 * Якщо схожих менше за `limit`, решта добирається найвищими за рейтингом. Сам серіал і серіали без постера
 * не беруться.
 */
export function pickSimilar(current: Pick<Show, 'id' | 'genres'>, pool: Show[], limit: number) {
  const genres = new Set(current.genres)
  const candidates = pool.filter((show) => show.id !== current.id && show.image !== null)

  const scored = candidates
    .map((show) => ({ show, shared: show.genres.filter((g) => genres.has(g)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || byRatingDesc(a.show, b.show))
    .map(({ show }) => show)
    .slice(0, limit)

  if (scored.length >= limit) return scored

  const taken = new Set(scored.map((show) => show.id))
  const fill = candidates
    .filter((show) => !taken.has(show.id))
    .sort(byRatingDesc)
    .slice(0, limit - scored.length)
  return [...scored, ...fill]
}

/** Рік прем'єри з дати `YYYY-MM-DD` або `null`, якщо дати немає. */
export function getYear(date: string | null): string | null {
  return date ? date.slice(0, 4) : null
}

/** Перші `max` жанрів через « · ». Порожній рядок, якщо жанрів немає. */
export function formatGenres(genres: string[], max = 2): string {
  return genres.slice(0, max).join(' · ')
}

/** «2008–2013», «2019–нині» для серіалів в ефірі, «2008» без дати завершення, `null` без прем'єри. */
export function formatYears(show: {
  premiered: string | null
  ended: string | null
  status: string
}) {
  const start = getYear(show.premiered)
  if (!start) return null
  if (show.status === 'Running') return `${start}–нині`
  const end = getYear(show.ended)
  if (!end || end === start) return start
  return `${start}–${end}`
}

export interface SeasonGroup {
  season: number
  episodes: Episode[]
}

/** Епізоди, згруповані за сезонами, у порядку зростання сезону. */
export function groupEpisodesBySeason(episodes: Episode[]): SeasonGroup[] {
  const map = new Map<number, Episode[]>()
  for (const episode of episodes) {
    const list = map.get(episode.season)
    if (list) list.push(episode)
    else map.set(episode.season, [episode])
  }
  return [...map.entries()]
    .sort(([a], [b]) => a - b)
    .map(([season, list]) => ({ season, episodes: list }))
}
