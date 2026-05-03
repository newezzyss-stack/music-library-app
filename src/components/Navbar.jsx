import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-green-300 shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to={user ? '/artists' : '/login'} className="flex items-center gap-2">
          <span className="text-2xl">♪</span>
          <span className="text-xl font-bold text-green-900">NeroDisc</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-6">
            <Link to="/artists" className="text-green-900 hover:text-green-700 font-medium">Artists</Link>
            <Link to="/albums" className="text-green-900 hover:text-green-700 font-medium">Albums</Link>
            <Link to="/tracks" className="text-green-900 hover:text-green-700 font-medium">Tracks</Link>
            <span className="text-green-800 text-sm">Hi, {user.username}</span>
            <button
              onClick={handleLogout}
              className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-green-900 hover:text-green-700 font-medium">Sign In</Link>
            <Link to="/register" className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
