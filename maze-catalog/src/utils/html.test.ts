import { describe, expect, it } from 'vitest'
import { sanitizeSummary } from './html'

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
})
