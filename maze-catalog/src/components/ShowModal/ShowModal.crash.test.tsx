import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../../routes'
import { mockFetch } from '../../test/api'
import { makeShow, makeShowDetails } from '../../test/fixtures'
import { createTestQueryClient } from '../../test/render'

// Верхній блок вікна падає під час рендеру.
vi.mock('../ShowHero/ShowHero', () => ({
  ShowHero: () => {
    throw new Error('hero render failed')
  },
}))

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// Code review, пункт 2: збій у вікні не прибирає каталог і хрестик.
describe('ShowModal crash', () => {
  it('shows the error inside the window, keeps the catalog and still closes', async () => {
    mockFetch([
      { match: '/shows/169?', body: makeShowDetails() },
      { match: '/shows?page=0', body: [makeShow({ id: 169 }), makeShow({ id: 2 })] },
    ])
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )

    await userEvent.click(await screen.findByRole('link', { name: /^Show 169/ }))

    const dialog = screen.getByRole('dialog')
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Щось пішло не так')
    expect(screen.getByRole('heading', { level: 1, name: 'Найкращі серіали' })).toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Закрити' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
    expect(screen.getAllByRole('link', { name: /^Show/ })).toHaveLength(2)
  })
})
