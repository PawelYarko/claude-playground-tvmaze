import { useLocation, useNavigate } from 'react-router-dom'
import { uk } from '../../i18n/uk'
import styles from './BackButton.module.css'

/** Як кнопка «Назад» у браузері; якщо сторінку відкрили за прямим посиланням — до каталогу. */
export function BackButton() {
  const navigate = useNavigate()
  const location = useLocation()
  // У першого запису історії застосунку React Router ставить key 'default'.
  const hasHistory = location.key !== 'default'

  return (
    <button
      type="button"
      className={styles.back}
      onClick={() => (hasHistory ? navigate(-1) : navigate('/'))}
    >
      {uk.show.back}
    </button>
  )
}
