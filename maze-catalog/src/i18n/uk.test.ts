import { describe, expect, it } from 'vitest'
import { uk } from './uk'

describe('uk.formatDate', () => {
  it('formats an ISO date in Ukrainian', () => {
    expect(uk.formatDate('2008-01-20')).toMatch(/^20 січня 2008/)
  })

  it('returns null instead of throwing for a date it cannot parse', () => {
    expect(uk.formatDate('2008-01')).toBeNull()
    expect(uk.formatDate('not a date')).toBeNull()
    expect(uk.formatDate('2008-13-45')).toBeNull()
  })
})
