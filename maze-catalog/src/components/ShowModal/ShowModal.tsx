import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { HttpError } from '../../api/tvmaze'
import type { ShowDetails } from '../../api/types'
import { useCloseShow } from '../../hooks/useCloseShow'
import { useRecommendations, useShowDetails } from '../../hooks/useShowDetails'
import { uk } from '../../i18n/uk'
import { CastList } from '../CastList/CastList'
import { BlockErrorFallback, ErrorBoundary } from '../ErrorBoundary/ErrorBoundary'
import { EpisodeList } from '../EpisodeList/EpisodeList'
import { ErrorState } from '../ErrorState/ErrorState'
import { Loader } from '../Loader/Loader'
import { Recommendations } from '../Recommendations/Recommendations'
import { ShowHero } from '../ShowHero/ShowHero'
import styles from './ShowModal.module.css'

const TITLE_ID = 'show-modal-title'

/**
 * Деталі серіалу у модальному вікні поверх каталогу (маршрут `show/:id`).
 * Закривається хрестиком, клавішею Escape, кліком поза вікном і кнопкою «Назад» браузера.
 */
export function ShowModal() {
  const { id } = useParams()
  const close = useCloseShow()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  // Чи почалося натискання на підкладці: виділення тексту, що закінчилося поза вікном, не закриває його.
  const pressedOnBackdrop = useRef(false)
  // Чи був у цьому вікні перехід на рекомендацію. Порівнюємо з попереднім id, а не з першим:
  // шлях A → B → A теж перехід.
  const [prevId, setPrevId] = useState(id)
  const [navigated, setNavigated] = useState(false)
  if (id !== prevId) {
    setPrevId(id)
    setNavigated(true)
  }

  // useLayoutEffect: `close()` має спрацювати, поки <dialog> ще в DOM, — тоді браузер
  // повертає фокус на картку, з якої вікно відкрили.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // Перехід на рекомендацію: новий серіал читається з початку.
  useEffect(() => {
    if (navigated && scrollRef.current) scrollRef.current.scrollTop = 0
  }, [id, navigated])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={TITLE_ID}
      onCancel={(event) => {
        // Escape: адресу змінюємо самі, вікно закриється, коли маршрут його прибере.
        event.preventDefault()
        close()
      }}
      onClose={(event) => {
        // Браузер закрив <dialog> сам: Chrome на повторний Escape закриває без скасовної `cancel`.
        // Тоді адреса має піти за ним. Подія `close`, поки вікно знову відкрите (StrictMode
        // закриває і відкриває його під час монтування), нічого не значить.
        if (!event.currentTarget.open) close()
      }}
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        // Клік по самому <dialog>, а не по вмісту, — це клік по підкладці поза вікном.
        if (pressedOnBackdrop.current && event.target === event.currentTarget) close()
      }}
    >
      <div ref={scrollRef} className={styles.scroll}>
        <div className={styles.closeBar}>
          <button type="button" className={styles.close} aria-label={uk.show.close} onClick={close}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {/* key: при переході на інший серіал (з рекомендацій) стан вмісту й помилки скидається.
            Збій у вікні показується у вікні: каталог під ним і хрестик лишаються. */}
        <ErrorBoundary key={id} fallback={(reset) => <ShowErrorFallback onRetry={reset} />}>
          <ShowModalContent id={Number(id)} focusTitle={navigated} />
        </ErrorBoundary>
      </div>
    </dialog>
  )
}

function ShowErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.state}>
      <ErrorState title={uk.errors.pageTitle} retryLabel={uk.errors.retry} onRetry={onRetry} />
    </div>
  )
}

function ShowModalContent({ id, focusTitle }: { id: number; focusTitle: boolean }) {
  const { data: show, isPending, error, isFetching, refetch } = useShowDetails(id)
  const loaded = show !== undefined

  useEffect(() => {
    if (focusTitle && loaded) document.getElementById(TITLE_ID)?.focus({ preventScroll: true })
  }, [focusTitle, loaded])

  // Дані з кешу показуємо, навіть якщо фонове оновлення не вдалося.
  if (!show) {
    if (isPending) return <Loader label={uk.show.loading} />

    const notFound = error instanceof HttpError && error.status === 404
    return (
      <div className={styles.state}>
        {notFound ? (
          <p role="alert" className={styles.message}>
            {uk.show.notFound}
          </p>
        ) : (
          <ErrorState
            title={uk.show.errorTitle}
            hint={uk.show.errorHint}
            retryLabel={uk.show.retry}
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        )}
      </div>
    )
  }

  return (
    <>
      <ShowHero show={show} titleId={TITLE_ID} />

      <div className={styles.sections}>
        {show._embedded.cast.length > 0 && (
          <Section id="cast-title" title={uk.show.cast}>
            <CastList cast={show._embedded.cast} />
          </Section>
        )}

        {show._embedded.seasons.length > 0 && (
          <Section id="episodes-title" title={uk.show.episodes}>
            <EpisodeList seasons={show._embedded.seasons} />
          </Section>
        )}

        <RecommendationsSection show={show} />
      </div>
    </>
  )
}

/** Розділ вікна з власним error boundary: збій одного розділу не прибирає решту. */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <ErrorBoundary fallback={(reset) => <BlockErrorFallback onRetry={reset} />}>
        {children}
      </ErrorBoundary>
    </section>
  )
}

/** Без схожих серіалів розділ ховається разом із заголовком. Запит той самий, що в `Recommendations`. */
function RecommendationsSection({ show }: { show: ShowDetails }) {
  const { data } = useRecommendations(show)
  if (data && data.length === 0) return null

  return (
    <Section id="recommendations-title" title={uk.show.recommendations}>
      <Recommendations show={show} />
    </Section>
  )
}
