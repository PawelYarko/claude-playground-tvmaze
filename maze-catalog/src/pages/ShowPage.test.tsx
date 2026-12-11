import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeShow, makeShowDetails } from '../test/fixtures'
import { renderWithProviders } from '../test/render'
import { ShowPage } from './ShowPage'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

const details = makeShowDetails()
const pool = [
  makeShow({ id: 169, genres: details.genres }),
  ...Array.from({ length: 10 }, (_, i) =>
    makeShow({ id: i + 1, name: `Similar ${i + 1}`, genres: ['Drama'], rating: { average: i } }),
  ),
]

function mockApi({ detailsStatus = 200 } = {}) {
  const fetchMock = vi.fn((url: string) => {
    if (url.includes('/shows/169')) {
      return Promise.resolve(jsonResponse(detailsStatus === 200 ? details : {}, detailsStatus))
    }
    if (url.includes('/shows?page=0')) return Promise.resolve(jsonResponse(pool))
    return Promise.reject(new Error(`Unexpected request: ${url}`))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderShowPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<p>Каталог</p>} />
      <Route path="/show/:id" element={<ShowPage />} />
    </Routes>,
    { route: '/show/169' },
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ShowPage', () => {
  it('shows a spinner, then the show with rating, genres, cast, episodes and recommendations', async () => {
    const fetchMock = mockApi()
    renderShowPage()

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження серіалу…')

    expect(await screen.findByRole('heading', { level: 1, name: 'Breaking Bad' })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/169?embed[]=cast&embed[]=episodes',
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

    // Епізоди: перший сезон розгорнуто, другий згорнуто.
    const seasons = screen
      .getByRole('region', { name: 'Епізоди' })
      .querySelectorAll<HTMLDetailsElement>('details')
    expect([...seasons].map((s) => s.open)).toEqual([true, false])
    expect(within(seasons[0]).getByText('2 епізоди')).toBeInTheDocument()
    expect(within(seasons[0]).getByText(/20 січня 2008/)).toBeInTheDocument()

    // Рекомендації: 6 карток, без самого серіалу.
    const recommendations = screen.getByRole('region', { name: 'Рекомендації' })
    const links = await within(recommendations).findAllByRole('link')
    expect(links).toHaveLength(6)
    expect(links.map((l) => l.getAttribute('href'))).not.toContain('/show/169')
  })

  it('shows an error message when the show cannot be loaded', async () => {
    mockApi({ detailsStatus: 404 })
    renderShowPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити серіал')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('goes to the catalog from the back button when opened by a direct link', async () => {
    mockApi({ detailsStatus: 404 })
    renderShowPage()

    await userEvent.click(await screen.findByRole('button', { name: '← Назад' }))
    expect(screen.getByText('Каталог')).toBeInTheDocument()
  })
})
