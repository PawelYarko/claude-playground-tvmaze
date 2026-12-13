import { screen, within } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../../test/api'
import { makeShow, makeShowDetails, SEASON_EPISODES } from '../../test/fixtures'
import { renderWithProviders } from '../../test/render'
import { ShowModal } from './ShowModal'

// Акторський блок падає під час рендеру — перевіряємо, що решта вікна живе.
vi.mock('../CastList/CastList', () => ({
  CastList: () => {
    throw new Error('cast render failed')
  },
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('ShowModal block boundaries', () => {
  it('replaces only the crashed block; the rest of the window keeps working', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const details = makeShowDetails()
    mockFetch([
      { match: '/shows/169?', body: details },
      {
        match: '/shows?page=0',
        body: Array.from({ length: 8 }, (_, i) => makeShow({ id: i + 1, genres: ['Drama'] })),
      },
      { match: '/seasons/753/episodes', body: SEASON_EPISODES[753] },
    ])

    renderWithProviders(
      <Routes>
        <Route path="/show/:id" element={<ShowModal />} />
      </Routes>,
      { route: '/show/169' },
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeVisible()
    const cast = screen.getByRole('region', { name: 'Актори' })
    expect(within(cast).getByRole('alert')).toHaveTextContent('Не вдалося показати цей блок')

    const episodes = screen.getByRole('region', { name: 'Епізоди' })
    expect(await within(episodes).findAllByRole('listitem')).toHaveLength(2)
    const recommendations = screen.getByRole('region', { name: 'Рекомендації' })
    expect(await within(recommendations).findAllByRole('link')).toHaveLength(6)
  })
})
