import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'
import { useToast } from '../context/ToastContext'
import Spinner from '../components/Spinner'

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Tracks() {
  const [tracks, setTracks] = useState([])
  const [albums, setAlbums] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('title')
  const [order, setOrder] = useState('asc')

  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ title: '', durationSeconds: '', trackNumber: '', albumId: '', genreId: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { showToast } = useToast()

  const fetchTracks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      params.append('sortBy', sortBy)
      params.append('order', order)
      const data = await api.get(`/tracks?${params}`)
      setTracks(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, sortBy, order])

  useEffect(() => {
    fetchTracks()
  }, [fetchTracks])

  useEffect(() => {
    Promise.all([
      api.get('/albums?sortBy=title&order=asc'),
      api.get('/genres?sortBy=name&order=asc'),
    ]).then(([a, g]) => { setAlbums(a); setGenres(g) }).catch(console.error)
  }, [])

  function openAdd() {
    setForm({
      title: '',
      durationSeconds: '',
      trackNumber: '',
      albumId: albums[0]?.id ?? '',
      genreId: genres[0]?.id ?? '',
    })
    setFormError('')
    setModal({ mode: 'add' })
  }

  function openEdit(track) {
    setForm({
      title: track.title,
      durationSeconds: track.durationSeconds,
      trackNumber: track.trackNumber,
      albumId: track.albumId,
      genreId: track.genreId,
    })
    setFormError('')
    setModal({ mode: 'edit', track })
  }

  function closeModal() {
    setModal(null)
    setFormError('')
  }

  function handleFormChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setFormError('')
  }

  function validate() {
    if (!form.title.trim()) return 'Title is required.'
    if (form.title.length > 200) return 'Title must be 200 characters or fewer.'
    if (!form.durationSeconds) return 'Duration is required.'
    const dur = parseInt(form.durationSeconds)
    if (isNaN(dur) || dur < 1 || dur > 7200) return 'Duration must be between 1 and 7200 seconds.'
    if (!form.trackNumber) return 'Track number is required.'
    const tn = parseInt(form.trackNumber)
    if (isNaN(tn) || tn < 1 || tn > 500) return 'Track number must be between 1 and 500.'
    if (!form.albumId) return 'Please select an album.'
    if (!form.genreId) return 'Please select a genre.'
    return null
  }

  async function handleSave() {
    const err = validate()
    if (err) { setFormError(err); return }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        durationSeconds: parseInt(form.durationSeconds),
        trackNumber: parseInt(form.trackNumber),
        albumId: parseInt(form.albumId),
        genreId: parseInt(form.genreId),
      }
      if (modal.mode === 'add') {
        await api.post('/tracks', payload)
        showToast('Track added successfully.')
      } else {
        await api.put(`/tracks/${modal.track.id}`, payload)
        showToast('Track updated.')
      }
      closeModal()
      fetchTracks()
    } catch (err) {
      setFormError(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await api.delete(`/tracks/${deleteTarget.id}`)
      showToast('Track deleted.')
      setDeleteTarget(null)
      fetchTracks()
    } catch (err) {
      showToast(err.message || 'Could not delete track.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-green-900">Tracks</h1>
        <button
          onClick={openAdd}
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
        >
          + Add Track
        </button>
      </div>

      <div className="mb-6 space-y-2">
        <input
          type="text"
          placeholder="Search tracks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="title">Sort: Title</option>
            <option value="trackNumber">Sort: Track #</option>
            <option value="durationSeconds">Sort: Duration</option>
          </select>
          <select
            value={order}
            onChange={e => setOrder(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : tracks.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          No tracks found.{search && ' Try a different search term.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tracks.map(track => (
            <div
              key={track.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-between items-start"
            >
              <div>
                <p className="font-semibold text-gray-900">{track.title}</p>
                <p className="text-sm text-gray-500">{track.albumTitle}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-400">#{track.trackNumber}</span>
                  <span className="text-xs text-gray-400">{formatDuration(track.durationSeconds)}</span>
                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                    {track.genreName}
                  </span>
                </div>
              </div>
              <div className="flex gap-3 ml-2 shrink-0">
                <button
                  onClick={() => openEdit(track)}
                  className="text-green-600 hover:text-green-800 text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteTarget(track)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold text-green-900 mb-4">
              {modal.mode === 'add' ? 'Add Track' : 'Edit Track'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  maxLength={200}
                  placeholder="Track title"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (seconds)</label>
                  <input
                    type="number"
                    name="durationSeconds"
                    value={form.durationSeconds}
                    onChange={handleFormChange}
                    min={1}
                    max={7200}
                    placeholder="e.g. 243"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Track #</label>
                  <input
                    type="number"
                    name="trackNumber"
                    value={form.trackNumber}
                    onChange={handleFormChange}
                    min={1}
                    max={500}
                    placeholder="e.g. 1"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Album</label>
                <select
                  name="albumId"
                  value={form.albumId}
                  onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <option value="">Select an album</option>
                  {albums.map(a => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                <select
                  name="genreId"
                  value={form.genreId}
                  onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <option value="">Select a genre</option>
                  {genres.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              {formError && (
                <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={closeModal}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : modal.mode === 'add' ? 'Add' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm mx-4">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Delete Track</h2>
            <p className="text-gray-600 text-sm mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{deleteTarget.title}</span>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
