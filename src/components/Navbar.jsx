import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
    setMenuOpen(false)
  }

  return (
    <nav className="bg-green-300 shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to={user ? '/artists' : '/login'}
          className="flex items-center gap-2"
          onClick={() => setMenuOpen(false)}
        >
          <span className="text-2xl">♪</span>
          <span className="text-xl font-bold text-green-900 tracking-tight">NeroDisc</span>
        </Link>

        {user ? (
          <>
            {/* Desktop nav */}
            <div className="hidden sm:flex items-center gap-6">
              <Link to="/artists" className="text-green-900 hover:text-green-700 font-medium">Artists</Link>
              <Link to="/albums" className="text-green-900 hover:text-green-700 font-medium">Albums</Link>
              <Link to="/tracks" className="text-green-900 hover:text-green-700 font-medium">Tracks</Link>
              <span className="text-green-800 text-sm border-l border-green-400 pl-4">
                Hi, {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700"
              >
                Logout
              </button>
            </div>

            {/* Mobile hamburger */}
            <button
              className="sm:hidden flex flex-col gap-1.5 p-2"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              <span className="block w-6 h-0.5 bg-green-900" />
              <span className="block w-6 h-0.5 bg-green-900" />
              <span className="block w-6 h-0.5 bg-green-900" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-green-900 hover:text-green-700 font-medium">Sign In</Link>
            <Link
              to="/register"
              className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700"
            >
              Register
            </Link>
          </div>
        )}
      </div>

      {/* Mobile dropdown */}
      {user && menuOpen && (
        <div className="sm:hidden bg-green-200 px-4 py-3 space-y-2 border-t border-green-400">
          <Link
            to="/artists"
            onClick={() => setMenuOpen(false)}
            className="block text-green-900 font-medium py-1"
          >
            Artists
          </Link>
          <Link
            to="/albums"
            onClick={() => setMenuOpen(false)}
            className="block text-green-900 font-medium py-1"
          >
            Albums
          </Link>
          <Link
            to="/tracks"
            onClick={() => setMenuOpen(false)}
            className="block text-green-900 font-medium py-1"
          >
            Tracks
          </Link>
          <div className="border-t border-green-400 pt-2 flex items-center justify-between">
            <span className="text-green-800 text-sm">Hi, {user.username}</span>
            <button
              onClick={handleLogout}
              className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
