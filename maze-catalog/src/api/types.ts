/** Поля серіалу з TVMaze, які зараз потрібні застосунку. Решта полів додаватиметься за потреби. */
export interface Show {
  id: number
  name: string
  genres: string[]
  premiered: string | null
  rating: { average: number | null }
  image: { medium: string; original: string } | null
}
