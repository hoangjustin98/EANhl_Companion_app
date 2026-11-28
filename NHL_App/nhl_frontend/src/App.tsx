import { Navigate, Route, Routes } from 'react-router'
import BottomNav from './components/BottomNav'
import DraftPage from './pages/DraftPage'
import LineupsPage from './pages/LineupsPage'

export default function App() {
  return (
    <>
      <main className="p-4 pb-20">
        <Routes>
          <Route path="/lineups" element={<LineupsPage />} />
          <Route path="/draft" element={<DraftPage />} />
          <Route path="*" element={<Navigate to="/lineups" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </>
  )
}
