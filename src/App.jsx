// NeroDisc — CS4S763 Coursework 2
// Module: Mobile Application Development
// Tutor: Justin Fletcher

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Artists from './pages/Artists'
import Albums from './pages/Albums'
import Tracks from './pages/Tracks'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-6xl mx-auto px-4 py-8">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/artists" element={<ProtectedRoute><Artists /></ProtectedRoute>} />
                <Route path="/albums" element={<ProtectedRoute><Albums /></ProtectedRoute>} />
                <Route path="/tracks" element={<ProtectedRoute><Tracks /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
