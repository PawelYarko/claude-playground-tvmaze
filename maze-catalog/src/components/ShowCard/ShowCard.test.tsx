import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeShow } from '../../test/fixtures'
import { renderWithProviders } from '../../test/render'
import { ShowCard } from './ShowCard'

describe('ShowCard', () => {
  it('shows the poster, title, year and up to two genres, linking to the show', () => {
    const { container } = renderWithProviders(
      <ShowCard show={makeShow({ id: 169, name: 'Breaking Bad' })} />,
    )

    const link = screen.getByRole('link', { name: 'Breaking Bad 2008 Drama · Crime' })
    expect(link).toHaveAttribute('href', '/show/169')
    expect(screen.getByRole('heading', { name: 'Breaking Bad' })).toBeInTheDocument()
    expect(screen.getByText('2008')).toBeInTheDocument()
    expect(screen.getByText('Drama · Crime')).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://static.tvmaze.com/medium/169.jpg',
    )
  })

  it('shows a placeholder without an image and hides empty year and genres', () => {
    const { container } = renderWithProviders(
      <ShowCard show={makeShow({ image: null, premiered: null, genres: [] })} />,
    )

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('Немає постера')).toBeInTheDocument()
    expect(container.querySelectorAll('p')).toHaveLength(0)
  })
})
