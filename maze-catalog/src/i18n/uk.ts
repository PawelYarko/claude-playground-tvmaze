const plural = new Intl.PluralRules('uk')

/** Українська множина: 1 епізод, 2 епізоди, 5 епізодів. */
function pluralize(n: number, one: string, few: string, many: string) {
  const form = plural.select(n)
  return form === 'one' ? one : form === 'few' ? few : many
}

const dateFormat = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export const uk = {
  appName: 'Maze',
  homeLink: 'Maze — на головну',
  catalog: {
    title: 'Найкращі серіали',
    subtitle: '20 серіалів із найвищим рейтингом за версією TVMaze',
    loading: 'Завантаження серіалів…',
    errorTitle: 'Не вдалося завантажити серіали',
    errorHint: "Перевірте з'єднання з інтернетом і спробуйте ще раз.",
    retry: 'Спробувати ще',
  },
  search: {
    label: 'Пошук серіалів',
    placeholder: 'Назва серіалу',
    title: 'Результати пошуку',
    found: (n: number) => `Знайдено: ${n}`,
    loading: 'Пошук серіалів…',
    empty: (query: string) => `Нічого не знайдено за запитом «${query}»`,
    emptyHint: 'Перевірте написання або спробуйте іншу назву.',
    errorTitle: 'Не вдалося виконати пошук',
    errorHint: "Перевірте з'єднання з інтернетом і спробуйте ще раз.",
    retry: 'Спробувати ще',
  },
  theme: {
    toLight: 'Увімкнути світлу тему',
    toDark: 'Увімкнути темну тему',
  },
  card: {
    noPoster: 'Немає постера',
  },
  show: {
    back: '← Назад',
    loading: 'Завантаження серіалу…',
    notFound: 'Серіал не знайдено',
    errorTitle: 'Не вдалося завантажити серіал',
    errorHint: "Перевірте з'єднання з інтернетом і спробуйте ще раз.",
    retry: 'Спробувати ще',
    ratingLabel: (rating: number) => `Рейтинг ${rating} з 10`,
    status: {
      Running: 'В ефірі',
      Ended: 'Завершено',
      'To Be Determined': 'Майбутнє невідоме',
      'In Development': 'У розробці',
    } as Record<string, string>,
    officialSite: 'Офіційний сайт',
    noDescription: 'Опису поки немає.',
    cast: 'Актори',
    castAs: (character: string) => `у ролі: ${character}`,
    showAllCast: (n: number) => `Показати всіх (${n})`,
    noCast: 'Інформації про акторів немає.',
    episodes: 'Епізоди',
    season: (n: number) => `Сезон ${n}`,
    episodeCount: (n: number) => `${n} ${pluralize(n, 'епізод', 'епізоди', 'епізодів')}`,
    special: 'Спецвипуск',
    minutes: (n: number) => `${n} хв`,
    noEpisodes: 'Епізодів поки немає.',
    episodesLoading: 'Завантаження епізодів…',
    episodesError: 'Не вдалося завантажити епізоди',
    recommendations: 'Рекомендації',
    recommendationsLoading: 'Завантаження рекомендацій…',
    recommendationsError: 'Не вдалося завантажити рекомендації',
  },
  /**
   * Дата `YYYY-MM-DD` українською; `null` для будь-якого іншого формату або неіснуючої дати.
   * Формат перевіряємо явно: `new Date` м'яко розбирає, наприклад, «2008-01» як 1 січня.
   */
  formatDate: (iso: string): string | null => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
    const date = new Date(`${iso}T00:00:00`)
    return Number.isNaN(date.getTime()) ? null : dateFormat.format(date)
  },
  errors: {
    blockTitle: 'Не вдалося показати цей блок',
    pageTitle: 'Щось пішло не так',
    retry: 'Спробувати ще',
    toHome: 'На головну',
  },
  notFound: {
    title: 'Сторінку не знайдено',
    toHome: 'На головну',
  },
}
