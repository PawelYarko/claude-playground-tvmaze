import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../test/api'
import { makeShow, makeShowDetails, SEASON_EPISODES } from '../test/fixtures'
import { createTestQueryClient, renderWithProviders } from '../test/render'
import { ShowPage } from './ShowPage'

const details = makeShowDetails()
const pool = [
  makeShow({ id: 169, genres: details.genres }),
  ...Array.from({ length: 10 }, (_, i) =>
    makeShow({ id: i + 1, name: `Similar ${i + 1}`, genres: ['Drama'], rating: { average: i } }),
  ),
]

/** Мок API сторінки серіалу. Статуси задаються по черзі для кожного запиту, див. `mockFetch`. */
function mockApi({
  detailsStatus = [200],
  pageStatus = [200],
}: { detailsStatus?: number[]; pageStatus?: number[] } = {}) {
  return mockFetch([
    { match: '/shows/169?', body: details, statuses: detailsStatus },
    { match: '/shows?page=0', body: pool, statuses: pageStatus },
    { match: '/seasons/753/episodes', body: SEASON_EPISODES[753] },
    { match: '/seasons/754/episodes', body: SEASON_EPISODES[754] },
  ])
}

function renderShowPage(queryClient = createTestQueryClient()) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<p>Каталог</p>} />
      <Route path="/show/:id" element={<ShowPage />} />
    </Routes>,
    { route: '/show/169', queryClient },
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ShowPage', () => {
  it('shows a spinner, then the show with rating, genres, cast, episodes and recommendations', async () => {
    const { fetchMock } = mockApi()
    renderShowPage()

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження серіалу…')

    expect(await screen.findByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/169?embed[]=cast&embed[]=seasons',
      expect.anything(),
    )
    expect(screen.getByText('2008–2013')).toBeInTheDocument()
    expect(screen.getByText('Завершено')).toBeInTheDocument()
    expect(screen.getByLabelText('Рейтинг 9.2 з 10')).toBeInTheDocument()
    expect(screen.getByText('Thriller')).toBeInTheDocument()
    expect(screen.getByText('Breaking Bad', { selector: 'b' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Офіційний сайт/ })).toHaveAttribute(
      'href',
      'https://www.amc.com/shows/breaking-bad',
    )

    // Актори: перші 12 із 14, решта — за кнопкою.
    const cast = screen.getByRole('region', { name: 'Актори' })
    expect(within(cast).getAllByRole('listitem')).toHaveLength(12)
    await userEvent.click(within(cast).getByRole('button', { name: 'Показати всіх (14)' }))
    expect(within(cast).getAllByRole('listitem')).toHaveLength(14)
    expect(within(cast).getByText('у ролі: Character 1')).toBeInTheDocument()

    // Епізоди: перший сезон розгорнуто й завантажено, другий згорнуто.
    const seasons = screen
      .getByRole('region', { name: 'Епізоди' })
      .querySelectorAll<HTMLDetailsElement>('details')
    expect([...seasons].map((s) => s.open)).toEqual([true, false])
    expect(within(seasons[0]).getByText('2 епізоди')).toBeInTheDocument()
    expect(await within(seasons[0]).findByText(/20 січня 2008/)).toBeInTheDocument()

    // Рекомендації: 6 карток, без самого серіалу.
    const recommendations = screen.getByRole('region', { name: 'Рекомендації' })
    const links = await within(recommendations).findAllByRole('link')
    expect(links).toHaveLength(6)
    expect(links.map((l) => l.getAttribute('href'))).not.toContain('/show/169')
  })

  it('says the show is not found for a 404, without a retry button', async () => {
    mockApi({ detailsStatus: [404] })
    renderShowPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('Серіал не знайдено')
    expect(screen.queryByRole('button', { name: 'Спробувати ще' })).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows an error with a retry button for a server error, and retry loads the show', async () => {
    const { callsTo } = mockApi({ detailsStatus: [500, 200] })
    renderShowPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити серіал')
    expect(alert).toHaveTextContent("Перевірте з'єднання з інтернетом і спробуйте ще раз.")

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeVisible()
    expect(callsTo('/shows/169?')).toBe(2)
  })

  it('keeps showing a cached show when a background refetch fails', async () => {
    mockApi({ detailsStatus: [500] })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['show', 169], details)
    renderShowPage(queryClient)

    await waitFor(() => expect(queryClient.getQueryState(['show', 169])?.status).toBe('error'))
    expect(screen.getByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeInTheDocument()
    expect(screen.queryByText('Не вдалося завантажити серіал')).not.toBeInTheDocument()
  })

  it('keeps showing cached recommendations when a background refetch fails', async () => {
    mockApi({ pageStatus: [500] })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['shows', 'page', 0], pool)
    renderShowPage(queryClient)

    await waitFor(() =>
      expect(queryClient.getQueryState(['shows', 'page', 0])?.status).toBe('error'),
    )
    const recommendations = screen.getByRole('region', { name: 'Рекомендації' })
    expect(within(recommendations).getAllByRole('link')).toHaveLength(6)
    expect(within(recommendations).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a recommendations error with a retry button, and retry loads them', async () => {
    mockApi({ pageStatus: [500, 200] })
    renderShowPage()

    await screen.findByRole('heading', { level: 1, name: 'Breaking Bad' })
    const recommendations = screen.getByRole('region', { name: 'Рекомендації' })
    const alert = await within(recommendations).findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити рекомендації')

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await within(recommendations).findAllByRole('link')).toHaveLength(6)
  })

  it('goes to the catalog from the back button when opened by a direct link', async () => {
    mockApi({ detailsStatus: [404] })
    renderShowPage()

    await userEvent.click(await screen.findByRole('button', { name: '← Назад' }))
    expect(screen.getByText('Каталог')).toBeInTheDocument()
  })
})
