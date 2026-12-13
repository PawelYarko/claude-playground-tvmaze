import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Layout } from '../../App'
import { BlockErrorFallback, ErrorBoundary } from './ErrorBoundary'

let shouldThrow = true

function Boom() {
  if (shouldThrow) throw new Error('boom')
  return <p>Відновлено</p>
}

beforeEach(() => {
  shouldThrow = true
  // React і наш componentDidCatch пишуть очікувану помилку в консоль; у тестах вона лише шум.
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ErrorBoundary', () => {
  it('replaces only the failed block and renders it again on retry', async () => {
    render(
      <>
        <p>Інший блок</p>
        <ErrorBoundary fallback={(reset) => <BlockErrorFallback onRetry={reset} />}>
          <Boom />
        </ErrorBoundary>
      </>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося показати цей блок')
    expect(screen.getByText('Інший блок')).toBeInTheDocument()

    shouldThrow = false
    await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))

    expect(screen.getByText('Відновлено')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Layout page boundary', () => {
  function renderApp() {
    const router = createMemoryRouter(
      [
        {
          element: <Layout />,
          children: [
            { path: '/', element: <Link to="/broken">Зламана сторінка</Link> },
            { path: '/broken', element: <Boom /> },
          ],
        },
      ],
      { initialEntries: ['/broken'] },
    )
    return render(<RouterProvider router={router} />)
  }

  it('keeps the header and shows a page error with retry and a link home', async () => {
    renderApp()

    expect(screen.getByRole('link', { name: 'Maze — на головну' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Щось пішло не так')

    await userEvent.click(screen.getByRole('link', { name: 'На головну' }))
    expect(screen.getByRole('link', { name: 'Зламана сторінка' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders the page again on retry', async () => {
    renderApp()

    shouldThrow = false
    await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))
    expect(screen.getByText('Відновлено')).toBeInTheDocument()
  })
})
