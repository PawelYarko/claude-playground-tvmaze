import { useParams } from 'react-router-dom'
import { BackButton } from '../components/BackButton/BackButton'
import { CastList } from '../components/CastList/CastList'
import { EpisodeList } from '../components/EpisodeList/EpisodeList'
import { Loader } from '../components/Loader/Loader'
import { Recommendations } from '../components/Recommendations/Recommendations'
import { ShowHero } from '../components/ShowHero/ShowHero'
import { useShowDetails } from '../hooks/useShowDetails'
import { uk } from '../i18n/uk'
import styles from './Page.module.css'

export function ShowPage() {
  const { id } = useParams()
  // key: при переході на інший серіал (з рекомендацій) стан сторінки скидається.
  return <ShowPageContent key={id} id={Number(id)} />
}

function ShowPageContent({ id }: { id: number }) {
  const { data: show, isPending, isError } = useShowDetails(id)

  if (isPending) {
    return (
      <main className="container">
        <Loader label={uk.show.loading} />
      </main>
    )
  }

  if (isError) {
    return (
      <main className={`container ${styles.page}`}>
        <BackButton />
        <p role="alert" className={styles.message}>
          {uk.show.error}
        </p>
      </main>
    )
  }

  return (
    <main>
      <ShowHero show={show} />

      <div className={`container ${styles.sections}`}>
        <section aria-labelledby="cast-title">
          <h2 id="cast-title" className={styles.sectionTitle}>
            {uk.show.cast}
          </h2>
          <CastList cast={show._embedded.cast} />
        </section>

        <section aria-labelledby="episodes-title">
          <h2 id="episodes-title" className={styles.sectionTitle}>
            {uk.show.episodes}
          </h2>
          <EpisodeList episodes={show._embedded.episodes} />
        </section>

        <section aria-labelledby="recommendations-title">
          <h2 id="recommendations-title" className={styles.sectionTitle}>
            {uk.show.recommendations}
          </h2>
          <Recommendations show={show} />
        </section>
      </div>
    </main>
  )
}
