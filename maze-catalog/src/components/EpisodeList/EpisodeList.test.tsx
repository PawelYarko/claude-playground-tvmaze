import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../../test/api'
import { makeEpisode, SEASON_EPISODES, SEASONS } from '../../test/fixtures'
import { renderWithProviders } from '../../test/render'
import { EpisodeList } from './EpisodeList'

afterEach(() => {
  vi.unstubAllGlobals()
})

const seasonRoutes = [
  { match: '/seasons/753/episodes', body: SEASON_EPISODES[753] },
  { match: '/seasons/754/episodes', body: SEASON_EPISODES[754] },
]

describe('EpisodeList', () => {
  it('loads episodes only for open seasons, one request per season', async () => {
    const { callsTo } = mockFetch(seasonRoutes)
    const { container } = renderWithProviders(<EpisodeList seasons={SEASONS} />)
    const [first, second] = container.querySelectorAll('details')

    // Перший сезон розгорнуто: спінер, потім епізоди.
    expect(within(first).getByRole('status')).toHaveTextContent('Завантаження епізодів…')
    expect(await within(first).findAllByRole('listitem')).toHaveLength(2)

    // Другий сезон згорнуто: запиту немає, рядків немає.
    expect(callsTo('/seasons/754/')).toBe(0)
    expect(within(second).queryAllByRole('listitem')).toHaveLength(0)

    await userEvent.click(within(second).getByText('Сезон 2'))

    expect(await within(second).findAllByRole('listitem')).toHaveLength(1)
    expect(callsTo('/seasons/754/')).toBe(1)
    expect(callsTo('/seasons/753/')).toBe(1)
  })

  it('shows the episode count from the season data, and nothing when it is unknown', async () => {
    mockFetch(seasonRoutes)
    const { container } = renderWithProviders(<EpisodeList seasons={SEASONS} />)
    const [first, second] = container.querySelectorAll('summary')

    expect(first).toHaveTextContent('Сезон 1')
    expect(first).toHaveTextContent('2 епізоди')
    expect(second).toHaveTextContent(/^Сезон 2$/)
    await screen.findAllByRole('listitem')
  })

  it('shows an error with a retry button when episodes fail to load', async () => {
    const { callsTo } = mockFetch([
      { match: '/seasons/753/episodes', body: SEASON_EPISODES[753], statuses: [500, 200] },
    ])
    renderWithProviders(<EpisodeList seasons={[SEASONS[0]]} />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити епізоди')

    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findAllByRole('listitem')).toHaveLength(2)
    expect(callsTo('/seasons/753/')).toBe(2)
  })

  it('hides an airdate that fails validation and still shows the runtime', async () => {
    mockFetch([
      {
        match: '/seasons/753/episodes',
        body: [{ ...makeEpisode({ runtime: 58 }), airdate: '2008-01' }],
      },
    ])
    renderWithProviders(<EpisodeList seasons={[SEASONS[0]]} />)

    const row = await screen.findByRole('listitem')
    expect(row).toHaveTextContent('58 хв')
    expect(row).not.toHaveTextContent('2008')
  })

  it('renders nothing when the show has no seasons', () => {
    const { container } = renderWithProviders(<EpisodeList seasons={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('drops the date and runtime line when both are missing', async () => {
    mockFetch([
      {
        match: '/seasons/753/episodes',
        body: [makeEpisode({ airdate: null, runtime: null })],
      },
    ])
    renderWithProviders(<EpisodeList seasons={[SEASONS[0]]} />)

    const row = await screen.findByRole('listitem')
    expect(row.children).toHaveLength(2)
    expect(row).toHaveTextContent('1.Pilot')
  })

  it('opens the first season by number, even if seasons come unsorted', async () => {
    mockFetch(seasonRoutes)
    const { container } = renderWithProviders(<EpisodeList seasons={[SEASONS[1], SEASONS[0]]} />)

    const summaries = [...container.querySelectorAll('summary')].map((s) => s.textContent)
    expect(summaries[0]).toContain('Сезон 1')
    await waitFor(() => expect(container.querySelector('details')?.open).toBe(true))
  })
})
