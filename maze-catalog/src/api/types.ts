import type { z } from 'zod'
import type {
  CastMemberSchema,
  EpisodeSchema,
  ImageSchema,
  SeasonSchema,
  ShowDetailsSchema,
  ShowSchema,
} from './schemas'

/** Типи виводяться зі схем zod у `schemas.ts`, тож типи й перевірки не можуть розійтися. */
export type Image = z.output<typeof ImageSchema>
export type Show = z.output<typeof ShowSchema>
export type CastMember = z.output<typeof CastMemberSchema>
export type Season = z.output<typeof SeasonSchema>
export type Episode = z.output<typeof EpisodeSchema>
export type ShowDetails = z.output<typeof ShowDetailsSchema>
