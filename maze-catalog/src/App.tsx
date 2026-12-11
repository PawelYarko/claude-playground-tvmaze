import { Route, Routes } from 'react-router-dom'
import { Header } from './components/Header/Header'
import { CatalogPage } from './pages/CatalogPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ShowPage } from './pages/ShowPage'

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/show/:id" element={<ShowPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
