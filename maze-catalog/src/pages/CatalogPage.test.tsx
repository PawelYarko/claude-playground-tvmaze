import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider, ScrollRestoration } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../test/api'
import { makeShow } from '../test/fixtures'
import { createTestQueryClient, renderWithProviders } from '../test/render'
import { CatalogPage } from './CatalogPage'

/** Рендер у data router, як у застосунку (`createHashRouter`). Повертає router для перевірки адреси. */
function renderWithDataRouter(route: string, { scrollRestoration = false } = {}) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            {scrollRestoration && <ScrollRestoration />}
            <CatalogPage />
          </>
        ),
      },
    ],
    { initialEntries: [route] },
  )
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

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

  describe('search', () => {
    const results = [
      { score: 0.9, show: makeShow({ id: 169, name: 'Breaking Bad' }) },
      { score: 0.5, show: makeShow({ id: 1000, name: 'Breaking Point' }) },
    ]

    it('searches by title while typing and shows the results', async () => {
      const { callsTo } = mockFetch([
        { match: '/search/shows', body: results },
        { match: '/shows?page=0', body: page },
      ])
      renderWithProviders(<CatalogPage />)

      await userEvent.type(screen.getByRole('searchbox', { name: 'Пошук серіалів' }), 'breaking')

      expect(await screen.findByRole('heading', { name: 'Результати пошуку' })).toBeInTheDocument()
      expect(await screen.findByText('Знайдено: 2')).toBeInTheDocument()
      const links = within(screen.getByRole('list')).getAllByRole('link')
      // Запит лишається в адресі вікна серіалу, щоб під вікном були ті самі результати.
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/show/169?q=breaking',
        '/show/1000?q=breaking',
      ])
      // Пауза 300 мс: запит іде один раз за весь набраний текст, а не за кожну літеру.
      expect(callsTo('/search/shows')).toBe(1)
      expect(callsTo('/search/shows?q=breaking')).toBe(1)
    })

    it('shows a message when nothing is found', async () => {
      mockFetch([{ match: '/search/shows', body: [] }])
      renderWithProviders(<CatalogPage />, { route: '/?q=xyzxyz' })

      expect(
        await screen.findByRole('heading', { name: 'Нічого не знайдено за запитом «xyzxyz»' }),
      ).toBeInTheDocument()
      expect(screen.getByText('Перевірте написання або спробуйте іншу назву.')).toBeInTheDocument()
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })

    it('takes the query from the address', async () => {
      mockFetch([{ match: '/search/shows', body: results }])
      renderWithProviders(<CatalogPage />, { route: '/?q=breaking' })

      expect(screen.getByRole('searchbox')).toHaveValue('breaking')
      expect(await screen.findAllByRole('link')).toHaveLength(2)
    })

    it('shows the top-rated shows again when the field is cleared', async () => {
      mockFetch([
        { match: '/search/shows', body: results },
        { match: '/shows?page=0', body: page },
      ])
      renderWithProviders(<CatalogPage />, { route: '/?q=breaking' })
      expect(await screen.findAllByRole('link')).toHaveLength(2)

      await userEvent.clear(screen.getByRole('searchbox'))

      expect(await screen.findByRole('heading', { name: 'Найкращі серіали' })).toBeInTheDocument()
      await waitFor(() => expect(screen.getAllByRole('link')).toHaveLength(20))
    })

    it('dims the previous results and hides their count while a new search loads', async () => {
      let resolveSecond: (response: Response) => void = () => {}
      const fetchMock = vi.fn((url: string) => {
        if (url.endsWith('q=breaking')) return Promise.resolve(jsonResponse(results))
        return new Promise<Response>((resolve) => {
          resolveSecond = resolve
        })
      })
      vi.stubGlobal('fetch', fetchMock)
      renderWithProviders(<CatalogPage />, { route: '/?q=breaking' })
      expect(await screen.findByText('Знайдено: 2')).toBeInTheDocument()

      await userEvent.type(screen.getByRole('searchbox'), ' bad')

      // Нові результати ще не прийшли: старі картки видно, але вони не видаються за нові.
      await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
          'https://api.tvmaze.com/search/shows?q=breaking%20bad',
          expect.anything(),
        ),
      )
      expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true')
      expect(screen.queryByText(/Знайдено/)).not.toBeInTheDocument()
      expect(screen.getByRole('status')).toHaveTextContent('Пошук серіалів…')

      resolveSecond(jsonResponse([results[0]]))

      expect(await screen.findByText('Знайдено: 1')).toBeInTheDocument()
      expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'false')
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('writes the address once after the pause, replacing the history entry', async () => {
      mockFetch([{ match: '/search/shows', body: results }])
      const router = renderWithDataRouter('/')

      await userEvent.type(screen.getByRole('searchbox'), 'breaking')

      // Під час введення адреса не змінюється на кожну літеру.
      expect(router.state.location.search).toBe('')
      await waitFor(() => expect(router.state.location.search).toBe('?q=breaking'))
      expect(router.state.historyAction).toBe('REPLACE')
    })

    // Як у застосунку: data router (`createHashRouter`) оновлює адресу в transition, а не одразу.
    it('keeps every keystroke and the caret position with a data router', async () => {
      mockFetch([{ match: '/search/shows', body: results }])
      const router = renderWithDataRouter('/?q=breking')
      const field = screen.getByRole<HTMLInputElement>('searchbox')

      await userEvent.type(field, 'a', { initialSelectionStart: 3, initialSelectionEnd: 3 })
      expect(field).toHaveValue('breaking')
      expect(field.selectionStart).toBe(4)

      await userEvent.clear(field)
      expect(field).toHaveValue('')
      await waitFor(() => expect(router.state.location.search).toBe(''))
    })

    it('takes the text from the address after navigation that the field did not make', async () => {
      mockFetch([{ match: '/search/shows', body: results }])
      const router = renderWithDataRouter('/')
      const field = screen.getByRole('searchbox')

      await userEvent.type(field, 'lost')
      await waitFor(() => expect(router.state.location.search).toBe('?q=lost'))

      await act(() => router.navigate('/?q=fargo'))
      expect(field).toHaveValue('fargo')

      // «Назад» у браузері веде на запис, який колись записало поле: текст однаково з адреси.
      await act(() => router.navigate(-1))
      expect(field).toHaveValue('lost')

      await act(() => router.navigate('/'))
      expect(field).toHaveValue('')
    })

    it('does not scroll the page to the top while typing', async () => {
      mockFetch([{ match: '/search/shows', body: results }])
      const scrollTo = vi.fn()
      vi.stubGlobal('scrollTo', scrollTo)
      const router = renderWithDataRouter('/', { scrollRestoration: true })
      scrollTo.mockClear()

      await userEvent.type(screen.getByRole('searchbox'), 'breaking')
      await waitFor(() => expect(router.state.location.search).toBe('?q=breaking'))

      expect(scrollTo).not.toHaveBeenCalledWith(0, 0)
    })

    it('shows an error with a retry button when the search fails', async () => {
      const { callsTo } = mockFetch([
        { match: '/search/shows', body: results, statuses: [500, 200] },
      ])
      renderWithProviders(<CatalogPage />, { route: '/?q=breaking' })

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Не вдалося виконати пошук')

      await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

      expect(await screen.findAllByRole('link')).toHaveLength(2)
      expect(callsTo('/search/shows')).toBe(2)
    })
  })
})
