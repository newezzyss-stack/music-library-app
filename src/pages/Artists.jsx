import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'

export default function Artists() {
  const [artists, setArtists] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [order, setOrder] = useState('asc')

  const fetchArtists = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      params.append('sortBy', sortBy)
      params.append('order', order)
      const data = await api.get(`/artists?${params}`)
      setArtists(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, sortBy, order])

  useEffect(() => {
    fetchArtists()
  }, [fetchArtists])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-green-900">Artists</h1>
      </div>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Search artists..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        >
          <option value="name">Sort: Name</option>
          <option value="country">Sort: Country</option>
        </select>
        <select
          value={order}
          onChange={e => setOrder(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        >
          <option value="asc">A → Z</option>
          <option value="desc">Z → A</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading...</div>
      ) : artists.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No artists found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {artists.map(artist => (
            <div
              key={artist.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
            >
              <p className="font-semibold text-gray-900">{artist.name}</p>
              <p className="text-sm text-gray-500">{artist.country}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
