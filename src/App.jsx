import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Artists from './pages/Artists'
import Albums from './pages/Albums'
import Tracks from './pages/Tracks'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/artists" element={<Artists />} />
            <Route path="/albums" element={<Albums />} />
            <Route path="/tracks" element={<Tracks />} />
            <Route path="*" element={<Navigate to="/artists" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
