import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeShow } from '../test/fixtures'
import { createTestQueryClient, renderWithProviders } from '../test/render'
import { CatalogPage } from './CatalogPage'

const page = Array.from({ length: 30 }, (_, i) => makeShow({ id: i + 1, rating: { average: i } }))

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CatalogPage', () => {
  it('shows a loading indicator, then the 20 top-rated shows', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(page))
    vi.stubGlobal('fetch', fetchMock)

    renderWithProviders(<CatalogPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження серіалів…')
    expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true')

    const list = await screen.findByRole('list', { busy: false })
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(20)
    // Найвищий рейтинг першим: у фікстурі він у серіалу з id 30.
    expect(links[0]).toHaveAttribute('href', '/show/30')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://api.tvmaze.com/shows?page=0', expect.anything())
  })

  it('shows an error with a retry button that loads the shows again', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(page))
    vi.stubGlobal('fetch', fetchMock)

    renderWithProviders(<CatalogPage />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити серіали')

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findAllByRole('link')).toHaveLength(20)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('keeps showing cached shows when a background refetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)))
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['shows', 'page', 0], page)
    renderWithProviders(<CatalogPage />, { queryClient })

    await waitFor(() =>
      expect(queryClient.getQueryState(['shows', 'page', 0])?.status).toBe('error'),
    )
    expect(screen.getAllByRole('link')).toHaveLength(20)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error when the response is not a list of shows', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'oops' })))
    renderWithProviders(<CatalogPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити серіали')
  })
})
