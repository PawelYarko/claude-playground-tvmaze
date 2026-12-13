import { vi } from 'vitest'

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export interface MockRoute {
  /** Частина URL, за якою впізнаємо запит. */
  match: string
  /** Тіло успішної відповіді. */
  body: unknown
  /**
   * Статуси по черзі для кожного запиту: [500, 200] — перший падає, другий успішний.
   * Останній статус повторюється для всіх наступних запитів. За замовчуванням [200].
   */
  statuses?: number[]
}

/** Підміняє `fetch`: відповідає за першим маршрутом, чий `match` є в URL. */
export function mockFetch(routes: MockRoute[]) {
  const calls = new Map<MockRoute, number>()
  const fetchMock = vi.fn((url: string) => {
    const route = routes.find((r) => url.includes(r.match))
    if (!route) return Promise.reject(new Error(`Unexpected request: ${url}`))
    const call = calls.get(route) ?? 0
    calls.set(route, call + 1)
    const statuses = route.statuses ?? [200]
    const status = statuses[Math.min(call, statuses.length - 1)]
    return Promise.resolve(jsonResponse(status === 200 ? route.body : {}, status))
  })
  vi.stubGlobal('fetch', fetchMock)
  return {
    fetchMock,
    /** Скільки запитів було до URL, що містить `match`. */
    callsTo: (match: string) => fetchMock.mock.calls.filter(([url]) => url.includes(match)).length,
  }
}
