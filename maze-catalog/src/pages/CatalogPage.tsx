import { useEffect, useState } from 'react'
import {
  NavigationType,
  Outlet,
  useLocation,
  useNavigationType,
  useSearchParams,
} from 'react-router-dom'
import type { Show } from '../api/types'
import { ErrorState } from '../components/ErrorState/ErrorState'
import { SearchBar } from '../components/SearchBar/SearchBar'
import { ShowCard, ShowCardSkeleton } from '../components/ShowCard/ShowCard'
import { ShowGrid, ShowGridItem } from '../components/ShowGrid/ShowGrid'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSearchShows } from '../hooks/useSearchShows'
import { TOP_SHOWS_LIMIT, useTopShows } from '../hooks/useTopShows'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

/** TVMaze повертає до 10 результатів пошуку. */
const SEARCH_SKELETON_COUNT = 10

export function CatalogPage() {
  const { input, setInput, query } = useSearchQuery()

  return (
    <main className={`container ${styles.page}`}>
      <SearchBar value={input} onChange={setInput} />
      {query ? <SearchResults query={query} /> : <TopShows />}
      {/* Вікно серіалу (`show/:id`) поверх каталогу. */}
      <Outlet />
    </main>
  )
}

/** Позначка в `history.state`: цю адресу записало саме поле пошуку. */
const SEARCH_FIELD_STATE = { fromSearchField: true }

function isOwnWrite(navigationType: NavigationType, state: unknown) {
  return (
    navigationType === NavigationType.Replace &&
    typeof state === 'object' &&
    state !== null &&
    'fromSearchField' in state
  )
}

/**
 * Текст у полі — локальна чернетка: вона оновлюється одразу, тож курсор і введення не губляться.
 * `?q=` записується після паузи 300 мс з позначкою `SEARCH_FIELD_STATE`. Будь-який інший перехід
 * (логотип, «Назад», посилання) не має позначки, і поле бере текст з адреси.
 */
function useSearchQuery() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = (searchParams.get('q') ?? '').trim()
  const [input, setInput] = useState(urlQuery)

  const [seenKey, setSeenKey] = useState(location.key)
  if (location.key !== seenKey) {
    setSeenKey(location.key)
    if (!isOwnWrite(navigationType, location.state)) setInput(urlQuery)
  }

  const trimmed = input.trim()
  const debounced = useDebouncedValue(trimmed)

  const onCatalog = location.pathname === '/'

  useEffect(() => {
    // Пауза ще не минула: у `debounced` старий текст, його не пишемо.
    if (debounced !== trimmed || debounced === urlQuery) return
    // Відкрите вікно серіалу (`/show/:id`): запис `?q=` замінив би його адресу і закрив вікно.
    if (!onCatalog) return
    setSearchParams(
      (params) => {
        const updated = new URLSearchParams(params)
        if (debounced) updated.set('q', debounced)
        else updated.delete('q')
        return updated
      },
      // replace: історія браузера не росте. preventScrollReset: введення — не перехід
      // на нову сторінку, прокрутка лишається на місці.
      { replace: true, preventScrollReset: true, state: SEARCH_FIELD_STATE },
    )
  }, [debounced, trimmed, urlQuery, onCatalog, setSearchParams])

  // Порожній запит не потребує API: найкращі серіали повертаються одразу, без паузи.
  return { input, setInput, query: trimmed ? debounced : '' }
}

function Intro({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className={styles.intro}>
      <h1 className={styles.title}>{title}</h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  )
}

function SkeletonGrid({ count, label }: { count: number; label: string }) {
  return (
    <>
      <p role="status" className="visually-hidden">
        {label}
      </p>
      <ShowGrid busy>
        {Array.from({ length: count }, (_, i) => (
          <ShowGridItem key={i}>
            <ShowCardSkeleton />
          </ShowGridItem>
        ))}
      </ShowGrid>
    </>
  )
}

function Shows({ shows, busy = false }: { shows: Show[]; busy?: boolean }) {
  return (
    <ShowGrid busy={busy}>
      {shows.map((show) => (
        <ShowGridItem key={show.id}>
          <ShowCard show={show} />
        </ShowGridItem>
      ))}
    </ShowGrid>
  )
}

function TopShows() {
  const { data: shows, isPending, isFetching, refetch } = useTopShows()

  return (
    <>
      <Intro title={uk.catalog.title} subtitle={uk.catalog.subtitle} />

      {isPending && <SkeletonGrid count={TOP_SHOWS_LIMIT} label={uk.catalog.loading} />}

      {/* Помилку показуємо лише без даних: картки з кешу лишаються, навіть якщо оновлення не вдалося. */}
      {!shows && !isPending && (
        <ErrorState
          title={uk.catalog.errorTitle}
          hint={uk.catalog.errorHint}
          retryLabel={uk.catalog.retry}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )}

      {shows && <Shows shows={shows} />}
    </>
  )
}

function SearchResults({ query }: { query: string }) {
  const { data, isPending, isFetching, isPlaceholderData, refetch } = useSearchShows(query)
  // Поки йде новий запит, `data` — результати попереднього (`keepPreviousData`).
  // Їх видно приглушеними, але не видаємо за результати поточного запиту.
  const shows = isPlaceholderData ? undefined : data
  const previous = isPlaceholderData ? data : undefined

  return (
    <>
      <Intro
        title={uk.search.title}
        subtitle={shows && shows.length > 0 ? uk.search.found(shows.length) : undefined}
      />

      {isPending && <SkeletonGrid count={SEARCH_SKELETON_COUNT} label={uk.search.loading} />}

      {previous && (
        <>
          <p role="status" className="visually-hidden">
            {uk.search.loading}
          </p>
          <div className={styles.stale}>
            {previous.length > 0 ? <Shows shows={previous} busy /> : null}
          </div>
        </>
      )}

      {!data && !isPending && (
        <ErrorState
          title={uk.search.errorTitle}
          hint={uk.search.errorHint}
          retryLabel={uk.search.retry}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )}

      {shows && shows.length === 0 && (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>{uk.search.empty(query)}</h2>
          <p className={styles.message}>{uk.search.emptyHint}</p>
        </div>
      )}

      {shows && shows.length > 0 && <Shows shows={shows} />}
    </>
  )
}
