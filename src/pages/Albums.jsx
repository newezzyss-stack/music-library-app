import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'
import { useToast } from '../context/ToastContext'
import Spinner from '../components/Spinner'

export default function Albums() {
  const [albums, setAlbums] = useState([])
  const [artists, setArtists] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('title')
  const [order, setOrder] = useState('asc')

  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ title: '', releaseYear: '', artistId: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { showToast } = useToast()

  const fetchAlbums = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      params.append('sortBy', sortBy)
      params.append('order', order)
      const data = await api.get(`/albums?${params}`)
      setAlbums(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, sortBy, order])

  useEffect(() => {
    fetchAlbums()
  }, [fetchAlbums])

  useEffect(() => {
    api.get('/artists?sortBy=name&order=asc').then(setArtists).catch(console.error)
  }, [])

  function openAdd() {
    setForm({ title: '', releaseYear: '', artistId: artists[0]?.id ?? '' })
    setFormError('')
    setModal({ mode: 'add' })
  }

  function openEdit(album) {
    setForm({ title: album.title, releaseYear: album.releaseYear, artistId: album.artistId })
    setFormError('')
    setModal({ mode: 'edit', album })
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
    if (!form.releaseYear) return 'Release year is required.'
    const year = parseInt(form.releaseYear)
    if (isNaN(year) || year < 1900 || year > 2100) return 'Release year must be between 1900 and 2100.'
    if (!form.artistId) return 'Please select an artist.'
    return null
  }

  async function handleSave() {
    const err = validate()
    if (err) { setFormError(err); return }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        releaseYear: parseInt(form.releaseYear),
        artistId: parseInt(form.artistId),
      }
      if (modal.mode === 'add') {
        await api.post('/albums', payload)
        showToast('Album added successfully.')
      } else {
        await api.put(`/albums/${modal.album.id}`, payload)
        showToast('Album updated.')
      }
      closeModal()
      fetchAlbums()
    } catch (err) {
      setFormError(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await api.delete(`/albums/${deleteTarget.id}`)
      showToast('Album deleted.')
      setDeleteTarget(null)
      fetchAlbums()
    } catch (err) {
      showToast(err.message || 'Could not delete album.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-green-900">Albums</h1>
        <button
          onClick={openAdd}
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
        >
          + Add Album
        </button>
      </div>

      <div className="mb-6 space-y-2">
        <input
          type="text"
          placeholder="Search albums..."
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
            <option value="releaseYear">Sort: Year</option>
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
      ) : albums.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          No albums found.{search && ' Try a different search term.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {albums.map(album => (
            <div
              key={album.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-between items-start"
            >
              <div>
                <p className="font-semibold text-gray-900">{album.title}</p>
                <p className="text-sm text-gray-500">{album.artistName}</p>
                <p className="text-xs text-gray-400 mt-1">{album.releaseYear}</p>
              </div>
              <div className="flex gap-3 ml-2 shrink-0">
                <button
                  onClick={() => openEdit(album)}
                  className="text-green-600 hover:text-green-800 text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteTarget(album)}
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
              {modal.mode === 'add' ? 'Add Album' : 'Edit Album'}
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
                  placeholder="Album title"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Release Year</label>
                <input
                  type="number"
                  name="releaseYear"
                  value={form.releaseYear}
                  onChange={handleFormChange}
                  min={1900}
                  max={2100}
                  placeholder="e.g. 1969"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Artist</label>
                <select
                  name="artistId"
                  value={form.artistId}
                  onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <option value="">Select an artist</option>
                  {artists.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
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
            <h2 className="text-lg font-bold text-gray-900 mb-2">Delete Album</h2>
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
