import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="bg-green-300 shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/artists" className="flex items-center gap-2">
          <span className="text-2xl">♪</span>
          <span className="text-xl font-bold text-green-900">NeroDisc</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link to="/artists" className="text-green-900 hover:text-green-700 font-medium">Artists</Link>
          <Link to="/albums" className="text-green-900 hover:text-green-700 font-medium">Albums</Link>
          <Link to="/tracks" className="text-green-900 hover:text-green-700 font-medium">Tracks</Link>
        </div>
      </div>
    </nav>
  )
}
