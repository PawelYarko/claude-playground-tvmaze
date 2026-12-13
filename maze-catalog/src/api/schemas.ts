import { z } from 'zod'

/**
 * Схеми відповідей TVMaze. Кожна відповідь перевіряється на межі API.
 *
 * Правила («м'яка» перевірка):
 * - Обов'язкові поля (id, назви, номери сезонів) мають бути коректними, інакше весь запис невалідний.
 * - Необов'язкове поле з некоректним значенням стає `null` (або порожнім списком), і UI його не показує.
 * - Некоректний запис у списку відкидається, решта списку лишається.
 */

/** Необов'язкове поле: некоректне значення стає `null`. */
const soft = <T extends z.ZodType>(schema: T) => schema.nullable().catch(null)

/** Елементи списку перевіряються по одному; некоректні відкидаються. */
const listOf = <T extends z.ZodType>(item: T) =>
  z.array(z.unknown()).transform((items) =>
    items.flatMap((value) => {
      const result = item.safeParse(value)
      return result.success ? [result.data] : []
    }),
  )

/** Вкладений необов'язковий список: усе, що не є списком, стає `[]`. */
const softList = <T extends z.ZodType>(item: T) => listOf(item).catch([])

/** `YYYY-MM-DD`, що є реальною датою. */
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()))

const id = z.number().int()

export const ImageSchema = z.object({
  medium: z.string(),
  original: z.string(),
})

export const ShowSchema = z.object({
  id,
  name: z.string(),
  genres: z.array(z.string()).catch([]),
  premiered: soft(isoDate),
  rating: z.object({ average: soft(z.number()) }).catch({ average: null }),
  image: soft(ImageSchema),
})

export const CastMemberSchema = z.object({
  person: z.object({ id, name: z.string(), image: soft(ImageSchema) }),
  character: z.object({ id, name: z.string() }),
})

export const SeasonSchema = z.object({
  id,
  number: z.number().int(),
  /** Кількість епізодів; у деяких сезонів TVMaze її не вказує. */
  episodeOrder: soft(z.number().int().nonnegative()),
})

export const EpisodeSchema = z.object({
  id,
  name: z.string(),
  season: z.number().int(),
  /** `null` у спецвипусків. */
  number: soft(z.number().int()),
  airdate: soft(isoDate),
  runtime: soft(z.number().positive()),
})

export const ShowDetailsSchema = ShowSchema.extend({
  status: z.string().catch(''),
  ended: soft(isoDate),
  officialSite: soft(z.string()),
  /** HTML від TVMaze. */
  summary: soft(z.string()),
  _embedded: z
    .object({
      cast: softList(CastMemberSchema),
      seasons: softList(SeasonSchema),
    })
    .catch({ cast: [], seasons: [] }),
})

export const SearchResultSchema = z.object({
  show: ShowSchema,
})

export const ShowListSchema = listOf(ShowSchema)
export const EpisodeListSchema = listOf(EpisodeSchema)
/** Відповідь `/search/shows`: `{ score, show }[]`. `score` не потрібен, тож його відкидаємо. */
export const SearchResultListSchema = listOf(SearchResultSchema)
