import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeShowDetails } from '../../test/fixtures'
import { renderWithProviders } from '../../test/render'
import { ShowHero } from './ShowHero'

describe('ShowHero', () => {
  it('hides the years and status line, the rating and the description when they are empty', () => {
    const { container } = renderWithProviders(
      <ShowHero
        show={makeShowDetails({
          premiered: null,
          status: '',
          rating: { average: null },
          summary: '<p></p>',
          officialSite: null,
          genres: [],
        })}
      />,
    )

    // Лишаються тільки назва й постер: жодного порожнього рядка.
    expect(screen.getByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeInTheDocument()
    expect(container.querySelectorAll('p, ul')).toHaveLength(0)
    expect(container).not.toHaveTextContent(/undefined|null/)
  })

  it('links to an http(s) official site', () => {
    renderWithProviders(<ShowHero show={makeShowDetails({ officialSite: 'http://www.amc.com' })} />)
    expect(screen.getByRole('link', { name: /Офіційний сайт/ })).toHaveAttribute(
      'href',
      'http://www.amc.com',
    )
  })

  it.each(['data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)', 'not a url'])(
    'hides the official site link for %s',
    (officialSite) => {
      renderWithProviders(<ShowHero show={makeShowDetails({ officialSite })} />)
      expect(screen.queryByRole('link', { name: /Офіційний сайт/ })).not.toBeInTheDocument()
    },
  )
})
