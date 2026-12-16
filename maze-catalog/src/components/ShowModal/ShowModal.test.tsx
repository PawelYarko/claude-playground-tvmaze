import { QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../../routes'
import { mockFetch, type MockRoute } from '../../test/api'
import { makeShow, makeShowDetails, SEASON_EPISODES } from '../../test/fixtures'
import { createTestQueryClient } from '../../test/render'

const details = makeShowDetails()
const pool = [
  makeShow({ id: 169, genres: details.genres }),
  ...Array.from({ length: 10 }, (_, i) =>
    makeShow({ id: i + 1, name: `Similar ${i + 1}`, genres: ['Drama'], rating: { average: i } }),
  ),
]

/** Мок API. Статуси задаються по черзі для кожного запиту, див. `mockFetch`. */
function mockApi({
  detailsStatus = [200],
  pageStatus = [200],
  extra = [],
}: { detailsStatus?: number[]; pageStatus?: number[]; extra?: MockRoute[] } = {}) {
  return mockFetch([
    ...extra,
    { match: '/shows/169?', body: details, statuses: detailsStatus },
    { match: '/shows?page=0', body: pool, statuses: pageStatus },
    { match: '/seasons/753/episodes', body: SEASON_EPISODES[753] },
    { match: '/seasons/754/episodes', body: SEASON_EPISODES[754] },
  ])
}

/** Увесь застосунок у data router, як `createHashRouter` у `main.tsx`. */
function renderApp(route: string, queryClient = createTestQueryClient()) {
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

const findDialog = (name = 'Breaking Bad') => screen.findByRole('dialog', { name })

beforeEach(() => {
  // ScrollRestoration прокручує вікно; у jsdom `scrollTo` не реалізовано.
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ShowModal', () => {
  it('shows a spinner, then the show with rating, genres, cast, episodes and recommendations', async () => {
    const { fetchMock } = mockApi()
    renderApp('/show/169')

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('status')).toHaveTextContent('Завантаження серіалу…')

    expect(await findDialog()).toBe(dialog)
    expect(within(dialog).getByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/169?embed[]=cast&embed[]=seasons',
      expect.anything(),
    )
    expect(within(dialog).getByText('2008–2013')).toBeInTheDocument()
    expect(within(dialog).getByText('Завершено')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Рейтинг 9.2 з 10')).toBeInTheDocument()
    expect(within(dialog).getByText('Thriller')).toBeInTheDocument()
    expect(within(dialog).getByText('Breaking Bad', { selector: 'b' })).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: /Офіційний сайт/ })).toHaveAttribute(
      'href',
      'https://www.amc.com/shows/breaking-bad',
    )

    // Актори: перші 12 із 14, решта — за кнопкою.
    const cast = within(dialog).getByRole('region', { name: 'Актори' })
    expect(within(cast).getAllByRole('listitem')).toHaveLength(12)
    await userEvent.click(within(cast).getByRole('button', { name: 'Показати всіх (14)' }))
    expect(within(cast).getAllByRole('listitem')).toHaveLength(14)
    expect(within(cast).getByText('у ролі: Character 1')).toBeInTheDocument()

    // Епізоди: перший сезон розгорнуто й завантажено, другий згорнуто.
    const seasons = within(dialog)
      .getByRole('region', { name: 'Епізоди' })
      .querySelectorAll<HTMLDetailsElement>('details')
    expect([...seasons].map((s) => s.open)).toEqual([true, false])
    expect(within(seasons[0]).getByText('2 епізоди')).toBeInTheDocument()
    expect(await within(seasons[0]).findByText(/20 січня 2008/)).toBeInTheDocument()

    // Рекомендації: 6 карток, без самого серіалу.
    const recommendations = within(dialog).getByRole('region', { name: 'Рекомендації' })
    const links = await within(recommendations).findAllByRole('link')
    expect(links).toHaveLength(6)
    expect(links.map((l) => l.getAttribute('href'))).not.toContain('/show/169')
  })

  it('says the show is not found for a 404, without a retry button', async () => {
    mockApi({ detailsStatus: [404] })
    renderApp('/show/169')

    const dialog = screen.getByRole('dialog')
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Серіал не знайдено')
    expect(within(dialog).queryByRole('button', { name: 'Спробувати ще' })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows an error with a retry button for a server error, and retry loads the show', async () => {
    const { callsTo } = mockApi({ detailsStatus: [500, 200] })
    renderApp('/show/169')

    const alert = await within(screen.getByRole('dialog')).findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити серіал')
    expect(alert).toHaveTextContent("Перевірте з'єднання з інтернетом і спробуйте ще раз.")

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await findDialog()).toBeVisible()
    expect(callsTo('/shows/169?')).toBe(2)
  })

  it('keeps showing a cached show when a background refetch fails', async () => {
    mockApi({ detailsStatus: [500] })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['show', 169], details)
    renderApp('/show/169', queryClient)

    await waitFor(() => expect(queryClient.getQueryState(['show', 169])?.status).toBe('error'))
    const dialog = screen.getByRole('dialog', { name: 'Breaking Bad' })
    expect(within(dialog).queryByText('Не вдалося завантажити серіал')).not.toBeInTheDocument()
  })

  it('keeps showing cached recommendations when a background refetch fails', async () => {
    mockApi({ pageStatus: [500] })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['shows', 'page', 0], pool)
    renderApp('/show/169', queryClient)

    await waitFor(() =>
      expect(queryClient.getQueryState(['shows', 'page', 0])?.status).toBe('error'),
    )
    const recommendations = within(await findDialog()).getByRole('region', {
      name: 'Рекомендації',
    })
    expect(within(recommendations).getAllByRole('link')).toHaveLength(6)
    expect(within(recommendations).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a recommendations error with a retry button, and retry loads them', async () => {
    // Перший запит робить каталог під вікном, другий — рекомендації, коли вони з'являються.
    const { callsTo } = mockApi({ pageStatus: [500, 500, 200] })
    renderApp('/show/169')

    const recommendations = within(await findDialog()).getByRole('region', {
      name: 'Рекомендації',
    })
    const alert = await within(recommendations).findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити рекомендації')

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await within(recommendations).findAllByRole('link')).toHaveLength(6)
    expect(callsTo('/shows?page=0')).toBe(3)
  })

  it('goes to the catalog from the close button when opened by a direct link', async () => {
    mockApi({ detailsStatus: [404] })
    const router = renderApp('/show/169')

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
    expect(router.state.historyAction).toBe('REPLACE')
    expect(screen.getByRole('heading', { level: 1, name: 'Найкращі серіали' })).toBeVisible()
  })

  it('opens over the catalog on a card click, and Escape goes back to the catalog', async () => {
    mockApi()
    const router = renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))

    const dialog = await findDialog()
    expect(router.state.location.pathname).toBe('/show/169')
    // Каталог лишається під вікном.
    expect(screen.getByRole('heading', { level: 1, name: 'Найкращі серіали' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Show 169/ })).toBeInTheDocument()

    fireEvent(dialog, new Event('cancel', { cancelable: true }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
    expect(router.state.historyAction).toBe('POP')
  })

  it('closes on the close button and on a click outside, but not on a click inside', async () => {
    mockApi()
    const router = renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    let dialog = await findDialog()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Закрити' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')

    await userEvent.click(screen.getByRole('link', { name: /^Show 169/ }))
    dialog = await findDialog()
    await userEvent.click(within(dialog).getByRole('heading', { level: 1 }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    // Клік по самому <dialog> — це клік по підкладці поза вікном.
    await userEvent.click(dialog)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
  })

  it('replaces the content on a recommendation click, and closing still goes to the catalog', async () => {
    mockApi({
      extra: [{ match: '/shows/10?', body: makeShowDetails({ id: 10, name: 'Similar 10' }) }],
    })
    const router = renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    const dialog = await findDialog()
    const recommendations = within(dialog).getByRole('region', { name: 'Рекомендації' })
    await userEvent.click(await within(recommendations).findByRole('link', { name: /^Similar 10/ }))

    expect(await findDialog('Similar 10')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/show/10')
    expect(router.state.historyAction).toBe('REPLACE')

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
    expect(router.state.historyAction).toBe('POP')
  })

  // Загальне code review, пункт 1: шлях A → B → A теж скидає прокрутку і ставить фокус на назву.
  it('scrolls to the top and focuses the title when a recommendation leads back to the first show', async () => {
    mockApi({
      extra: [{ match: '/shows/10?', body: makeShowDetails({ id: 10, name: 'Similar 10' }) }],
    })
    renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    const first = await findDialog()
    await userEvent.click(
      await within(within(first).getByRole('region', { name: 'Рекомендації' })).findByRole('link', {
        name: /^Similar 10/,
      }),
    )
    const second = await findDialog('Similar 10')

    // У jsdom немає прокрутки: запам'ятовуємо значення, яке ставить вікно.
    const scroller = second.firstElementChild as HTMLElement
    let scrollTop = 0
    Object.defineProperty(scroller, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value
      },
    })
    scroller.scrollTop = 500

    await userEvent.click(
      await within(within(second).getByRole('region', { name: 'Рекомендації' })).findByRole(
        'link',
        { name: /^Show 169/ },
      ),
    )
    const back = await findDialog()
    await waitFor(() =>
      expect(within(back).getByRole('heading', { level: 1, name: 'Breaking Bad' })).toHaveFocus(),
    )
    expect(scrollTop).toBe(0)
  })

  it('goes to the catalog after a recommendation when opened by a direct link', async () => {
    mockApi({
      extra: [{ match: '/shows/10?', body: makeShowDetails({ id: 10, name: 'Similar 10' }) }],
    })
    const router = renderApp('/show/169')

    const recommendations = within(await findDialog()).getByRole('region', {
      name: 'Рекомендації',
    })
    await userEvent.click(await within(recommendations).findByRole('link', { name: /^Similar 10/ }))
    await findDialog('Similar 10')

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('keeps the search results under the window and returns to them', async () => {
    mockApi({
      extra: [
        {
          match: '/search/shows',
          body: [
            { score: 1, show: pool[0] },
            { score: 0.5, show: pool[1] },
          ],
        },
      ],
    })
    const router = renderApp('/?q=breaking')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    await findDialog()
    expect(router.state.location.pathname).toBe('/show/169')
    expect(router.state.location.search).toBe('?q=breaking')
    expect(screen.getByRole('searchbox')).toHaveValue('breaking')
    expect(screen.getByRole('heading', { level: 1, name: 'Результати пошуку' })).toBeInTheDocument()

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.search).toBe('?q=breaking')
    expect(screen.getAllByRole('link', { name: /^Show 169|^Similar 1/ })).toHaveLength(2)
  })

  // Code review, пункт 1: відкладений запис `?q=` не має переписати адресу вікна.
  it('keeps the window entry when the card is clicked right after typing in search', async () => {
    mockApi({ extra: [{ match: '/search/shows', body: [] }] })
    const router = renderApp('/')

    const card = await screen.findByRole('link', { name: /^Show 169/ })
    await userEvent.type(screen.getByRole('searchbox'), 'lost')
    await userEvent.click(card)
    await findDialog()

    // Пауза пошуку (300 мс) минула, поки вікно відкрите.
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(router.state.location.pathname).toBe('/show/169')
    expect(router.state.location.state).toEqual({ fromCatalog: true })

    const actions: string[] = []
    router.subscribe((state) => actions.push(state.historyAction))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    // Закриття — крок назад. Потім поле дописує в адресу чернетку, введену до кліку.
    await waitFor(() => expect(router.state.location.search).toBe('?q=lost'))
    expect(actions[0]).toBe('POP')
    expect(router.state.location.pathname).toBe('/')
  })

  // Загальне code review, пункт 2: текст, введений до кінця паузи, не губиться після кліку по картці.
  it('keeps the text typed right before a card click when the window opens and closes', async () => {
    mockApi({ extra: [{ match: '/search/shows', body: [{ score: 1, show: pool[0] }] }] })
    const router = renderApp('/?q=breaking')

    const card = await screen.findByRole('link', { name: /^Show 169/ })
    await userEvent.type(screen.getByRole('searchbox'), ' b')
    await userEvent.click(card)
    await findDialog()
    expect(screen.getByRole('searchbox')).toHaveValue('breaking b')

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('searchbox')).toHaveValue('breaking b')
    await waitFor(() => expect(router.state.location.search).toBe('?q=breaking+b'))
  })

  // Каталог під вікном не перемальовується: картка лишається, і `<dialog>` повертає на неї фокус.
  it('keeps the catalog under the window on the address query until the window closes', async () => {
    const { callsTo } = mockApi({
      extra: [{ match: '/search/shows', body: [{ score: 1, show: pool[0] }] }],
    })
    renderApp('/?q=breaking')

    const card = await screen.findByRole('link', { name: /^Show 169/ })
    await userEvent.type(screen.getByRole('searchbox'), ' b')
    await userEvent.click(card)
    await findDialog()

    // Пауза пошуку (300 мс) минула, поки вікно відкрите.
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(callsTo('q=breaking%20b')).toBe(0)
    expect(card).toBeInTheDocument()

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(callsTo('q=breaking%20b')).toBe(1))
  })

  // Після закриття картки, з якої відкрили вікно, може вже не бути (каталог показує новий запит).
  it('moves focus to the search field when the card is gone after closing', async () => {
    mockApi({
      extra: [
        { match: 'q=breaking%20b', body: [] },
        { match: '/search/shows', body: [{ score: 1, show: pool[0] }] },
      ],
    })
    renderApp('/?q=breaking')

    const card = await screen.findByRole('link', { name: /^Show 169/ })
    await userEvent.type(screen.getByRole('searchbox'), ' b')
    await userEvent.click(card)
    await findDialog()

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('searchbox')).toHaveFocus()
  })

  it('does not focus the search field when a window opened by a direct link closes', async () => {
    mockApi()
    renderApp('/show/169')

    await userEvent.click(within(await findDialog()).getByRole('button', { name: 'Закрити' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
  })

  // Code review, пункт 3: закриття, після якого вікно лишилося, не блокує наступні.
  it('can close again when a close lands on another show entry', async () => {
    mockApi({
      extra: [{ match: '/shows/10?', body: makeShowDetails({ id: 10, name: 'Similar 10' }) }],
    })
    const router = renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    await findDialog()
    await act(() => router.navigate('/show/10', { state: { fromCatalog: true } }))
    await findDialog('Similar 10')

    // Крок назад веде на /show/169: вікно лишається відкритим.
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await findDialog()
    expect(router.state.location.pathname).toBe('/show/169')

    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрити' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
  })

  // Code review, пункт 4: браузер закрив <dialog> сам (повторний Escape у Chrome).
  it('goes to the catalog when the browser closes the dialog by itself', async () => {
    mockApi()
    const router = renderApp('/')

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))
    const dialog = (await findDialog()) as HTMLDialogElement

    // Подія `close`, поки вікно відкрите (так буває в StrictMode), нічого не змінює.
    fireEvent(dialog, new Event('close'))
    expect(router.state.location.pathname).toBe('/show/169')

    dialog.close()
    fireEvent(dialog, new Event('close'))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
  })

  it('hides empty sections together with their titles', async () => {
    mockApi({
      pageStatus: [200],
      extra: [
        {
          match: '/shows/169?',
          body: makeShowDetails({ _embedded: { cast: [], seasons: [] } }),
        },
        { match: '/shows?page=0', body: [pool[0]] },
      ],
    })
    renderApp('/show/169')

    const dialog = await findDialog()
    await waitFor(() => expect(within(dialog).queryByRole('status')).not.toBeInTheDocument())
    expect(within(dialog).queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('region')).not.toBeInTheDocument()
  })
})
