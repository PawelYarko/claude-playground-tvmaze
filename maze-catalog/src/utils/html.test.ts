import { describe, expect, it } from 'vitest'
import { safeHttpUrl, sanitizeSummary } from './html'

describe('safeHttpUrl', () => {
  it('keeps http and https URLs', () => {
    expect(safeHttpUrl('http://www.amc.com/shows/breaking-bad')).toBe(
      'http://www.amc.com/shows/breaking-bad',
    )
    expect(safeHttpUrl('https://example.com')).toBe('https://example.com')
  })

  it('rejects other schemes, invalid URLs and empty values', () => {
    expect(safeHttpUrl('javascript:alert(1)')).toBeNull()
    expect(safeHttpUrl('data:text/html,<b>x</b>')).toBeNull()
    expect(safeHttpUrl('www.example.com')).toBeNull()
    expect(safeHttpUrl(null)).toBeNull()
  })
})

describe('sanitizeSummary', () => {
  it('keeps allowed formatting tags', () => {
    expect(sanitizeSummary('<p><b>Breaking Bad</b> follows <i>Walter</i>.</p>')).toBe(
      '<p><b>Breaking Bad</b> follows <i>Walter</i>.</p>',
    )
  })

  it('removes scripts, event handlers and other attributes', () => {
    expect(sanitizeSummary('<p onclick="alert(1)" class="x">Hi<script>alert(1)</script></p>')).toBe(
      '<p>Hi</p>',
    )
  })

  it('unwraps disallowed tags but keeps their text', () => {
    expect(
      sanitizeSummary(
        '<p>See <a href="javascript:alert(1)">this</a><img src=x onerror=alert(1)></p>',
      ),
    ).toBe('<p>See this</p>')
  })

  it('returns an empty string for null', () => {
    expect(sanitizeSummary(null)).toBe('')
  })

  it('returns an empty string for markup without text', () => {
    expect(sanitizeSummary('<p></p>')).toBe('')
    expect(sanitizeSummary('<p> <br> </p>')).toBe('')
    expect(sanitizeSummary('<p><script>alert(1)</script></p>')).toBe('')
  })
})
