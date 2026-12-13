import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, getTheme, THEME_STORAGE_KEY } from './theme'

function themeColorMeta() {
  return document.querySelector('meta[name="theme-color"]')
}

describe('theme', () => {
  beforeEach(() => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#000000'
    document.head.append(meta)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    themeColorMeta()?.remove()
    delete document.documentElement.dataset.theme
    localStorage.clear()
  })

  it('is dark when data-theme is not set', () => {
    expect(getTheme()).toBe('dark')
  })

  it('treats an unknown data-theme value as dark', () => {
    document.documentElement.dataset.theme = 'blue'
    expect(getTheme()).toBe('dark')
  })

  it('applyTheme sets the attribute, the browser color and the stored value', () => {
    applyTheme('light')

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(getTheme()).toBe('light')
    expect(themeColorMeta()).toHaveAttribute('content', '#ffffff')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    applyTheme('dark')

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(themeColorMeta()).toHaveAttribute('content', '#000000')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('switches the theme even when localStorage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })

    expect(() => applyTheme('light')).not.toThrow()
    expect(getTheme()).toBe('light')
  })
})
