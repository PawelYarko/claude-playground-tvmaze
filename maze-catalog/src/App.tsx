import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header/Header'
import { CatalogPage } from './pages/CatalogPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ShowPage } from './pages/ShowPage'

/** Нова сторінка відкривається згори, а не з місця прокрутки попередньої. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/show/:id" element={<ShowPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
