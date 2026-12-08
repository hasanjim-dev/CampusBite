import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  CalendarDays,
  MapPin,
  Search,
  Plus,
  X,
  Image as ImageIcon,
  Sparkles,
  CalendarCheck,
  RefreshCw,
  AlertCircle,
  LayoutGrid,
  List,
  ArrowUpDown,
  Store,
  Trash2,
  Clock,
  SlidersHorizontal,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { getImageUrl } from '../utils/imageUrl'
import EventCard from '../components/events/EventCard'
import EventFormPanel from '../components/events/EventFormPanel'
import { getEventStatus, timeToMinutes } from '../components/events/eventUtils'

const initialFormData = {
  name: '',
  event_date: '',
  start_time: '',
  end_time: '',
  location: '',
  description: '',
  image_url: '',
}

function EventSkeleton({ viewMode = 'grid' }) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 animate-pulse sm:flex-row"
          >
            <div className="h-52 bg-slate-800 sm:h-auto sm:w-72" />
            <div className="flex-1 space-y-4 p-6">
              <div className="h-5 w-1/3 rounded-lg bg-slate-800" />
              <div className="h-4 w-3/4 rounded-lg bg-slate-800" />
              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                <div className="h-12 rounded-xl bg-slate-800" />
                <div className="h-12 rounded-xl bg-slate-800" />
                <div className="h-12 rounded-xl bg-slate-800" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 animate-pulse"
        >
          <div className="h-56 bg-slate-800" />
          <div className="space-y-4 p-6">
            <div className="h-5 w-3/4 rounded-lg bg-slate-800" />
            <div className="h-3 w-full rounded-lg bg-slate-800" />
            <div className="h-3 w-2/3 rounded-lg bg-slate-800" />
            <div className="mt-6 h-12 rounded-xl bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  )
}

function DeleteEventModal({ event, deleting, onConfirm, onCancel }) {
  useEffect(() => {
    if (!event) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !deleting) onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [event, deleting, onCancel])

  if (!event) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !deleting && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm event deletion"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-rose-400/20 bg-[#121f34] p-6 shadow-2xl"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/15 text-rose-400">
          <Trash2 size={22} />
        </div>

        <h3 className="mt-4 text-xl font-extrabold text-white">
          Delete &ldquo;{event.name}&rdquo;?
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          This will permanently delete the event and its associated participant
          listings. This action cannot be undone.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-rose-400 disabled:opacity-60"
          >
            {deleting ? (
              <RefreshCw size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {deleting ? 'Deleting...' : 'Delete Event'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Events() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const navigate = useNavigate()
  const searchInputRef = useRef(null)

  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('soonest')
  const [viewMode, setViewMode] = useState('grid')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingEventId, setEditingEventId] = useState(null)
  const [eventToDelete, setEventToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [formData, setFormData] = useState(initialFormData)
  const [imageFile, setImageFile] = useState(null)

  const objectPreviewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : ''),
    [imageFile]
  )

  useEffect(() => {
    if (!objectPreviewUrl) return
    return () => URL.revokeObjectURL(objectPreviewUrl)
  }, [objectPreviewUrl])

  const imagePreview =
    objectPreviewUrl || (formData.image_url ? getImageUrl(formData.image_url) : '')

  const loadEvents = useCallback(async () => {
    try {
      setError('')
      const response = await api.get('/events')

      if (response.data.success) {
        setEvents(response.data.data || [])
      } else {
        setError(response.data.message || 'Failed to load events.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load events.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const init = async () => {
      if (active) await loadEvents()
    }
    init()
    return () => {
      active = false
    }
  }, [loadEvents])

  useEffect(() => {
    const handleShortcut = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const handleRetry = () => {
    setLoading(true)
    loadEvents()
  }

  const resetForm = () => {
    setFormData(initialFormData)
    setImageFile(null)
    setEditingEventId(null)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFieldValue = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, JPEG, PNG and WEBP images are allowed.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size cannot exceed 5 MB.')
      return
    }

    setImageFile(file)
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Event name is required.')
      return
    }

    if (!formData.event_date) {
      toast.error('Please pick an event date.')
      return
    }

    const startMins = timeToMinutes(formData.start_time)
    const endMins = timeToMinutes(formData.end_time)
    if (startMins !== null && endMins !== null && endMins <= startMins) {
      toast.error('End time must be later than start time.')
      return
    }

    try {
      setSubmitting(true)

      const payload = new FormData()
      payload.append('name', formData.name.trim())
      payload.append('event_date', formData.event_date)
      payload.append('location', formData.location.trim())
      payload.append('description', formData.description.trim())

      if (formData.start_time) {
        payload.append('start_time', formData.start_time)
      }

      if (formData.end_time) {
        payload.append('end_time', formData.end_time)
      }

      if (imageFile) {
        payload.append('image', imageFile)
      }

      const response = editingEventId
        ? await api.put(`/events/${editingEventId}`, payload)
        : await api.post('/events', payload)

      if (response.data.success) {
        toast.success(
          editingEventId
            ? 'Event updated successfully!'
            : 'Event created successfully!'
        )

        resetForm()
        setShowForm(false)
        await loadEvents()
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditEvent = (event) => {
    setImageFile(null)
    setEditingEventId(event.id)

    setFormData({
      name: event.name || '',
      event_date: event.event_date
        ? String(event.event_date).split('T')[0]
        : '',
      start_time: event.start_time ? String(event.start_time).slice(0, 5) : '',
      end_time: event.end_time ? String(event.end_time).slice(0, 5) : '',
      location: event.location || '',
      description: event.description || '',
      image_url: event.image_url || '',
    })

    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const confirmDeleteEvent = async () => {
    if (!eventToDelete) return

    try {
      setDeleting(true)
      const response = await api.delete(`/events/${eventToDelete.id}`)

      if (response.data.success) {
        toast.success('Event deleted successfully!')
        setEvents((prev) => prev.filter((item) => item.id !== eventToDelete.id))
        setEventToDelete(null)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event.')
    } finally {
      setDeleting(false)
    }
  }

  const stats = useMemo(() => {
    let upcomingCount = 0
    let thisWeekCount = 0
    let pastCount = 0
    let totalShops = 0

    for (const ev of events) {
      const status = getEventStatus(ev)
      totalShops += Number(ev.participant_shop_count ?? ev.shop_count ?? 0)
      if (status.isPast) {
        pastCount += 1
      } else {
        upcomingCount += 1
        if (
          status.key === 'live' ||
          status.key === 'today' ||
          (status.diffDays !== undefined && status.diffDays <= 7)
        ) {
          thisWeekCount += 1
        }
      }
    }

    return { upcomingCount, thisWeekCount, pastCount, totalShops }
  }, [events])

  const filteredEvents = useMemo(() => {
    const searchText = search.toLowerCase().trim()

    const list = events.filter((event) => {
      const matchesSearch =
        !searchText ||
        event.name?.toLowerCase().includes(searchText) ||
        event.location?.toLowerCase().includes(searchText) ||
        event.description?.toLowerCase().includes(searchText)

      if (!matchesSearch) return false

      const status = getEventStatus(event)
      if (statusFilter === 'upcoming') return !status.isPast
      if (statusFilter === 'week') {
        return (
          !status.isPast &&
          (status.key === 'live' ||
            status.key === 'today' ||
            (status.diffDays !== undefined && status.diffDays <= 7))
        )
      }
      if (statusFilter === 'past') return status.isPast
      return true
    })

    const sorted = [...list]
    if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.id) - Number(a.id))
    } else if (sortBy === 'shops') {
      sorted.sort(
        (a, b) =>
          Number(b.participant_shop_count ?? b.shop_count ?? 0) -
          Number(a.participant_shop_count ?? a.shop_count ?? 0)
      )
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    } else {
      sorted.sort((a, b) => {
        const aPast = getEventStatus(a).isPast ? 1 : 0
        const bPast = getEventStatus(b).isPast ? 1 : 0
        if (aPast !== bPast) return aPast - bPast
        return String(a.event_date || '').localeCompare(
          String(b.event_date || '')
        )
      })
    }

    return sorted
  }, [events, search, statusFilter, sortBy])

  const filterChips = [
    { key: 'all', label: 'All Events', count: events.length, icon: CalendarDays },
    {
      key: 'upcoming',
      label: 'Upcoming',
      count: stats.upcomingCount,
      icon: Sparkles,
    },
    { key: 'week', label: 'This Week', count: stats.thisWeekCount, icon: Clock },
    { key: 'past', label: 'Past', count: stats.pastCount, icon: CalendarCheck },
  ]

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'all' || sortBy !== 'soonest'

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-1 pb-14">
      {/* Hero Banner */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-700/55 bg-gradient-to-br from-[#16273f] via-[#111f34] to-[#0f2936] px-6 py-10 shadow-2xl shadow-black/25 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-72 w-72 rounded-full border-[35px] border-cyan-400/10" />
        <div className="pointer-events-none absolute -bottom-32 right-24 -z-10 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 -z-10 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-bold tracking-wider text-cyan-200">
              <Sparkles size={14} />
              CAMPUSBITE COMMUNITY
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight text-white md:text-5xl">
              Campus Events
              <span className="block bg-gradient-to-r from-cyan-300 via-teal-300 to-sky-300 bg-clip-text text-transparent">
                Make memories together.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
              Discover food festivals, pop-up stalls, and campus celebrations.
              Explore participating shops and menus in one place.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    if (showForm) {
                      resetForm()
                    }
                    setShowForm((prev) => !prev)
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-3 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/25 transition hover:-translate-y-0.5 hover:brightness-110"
                >
                  {showForm ? <X size={17} /> : <Plus size={17} />}
                  {showForm ? 'Close Studio' : 'Create Event'}
                </button>
              )}

              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0b1424]/55 px-5 py-3 text-sm font-bold text-slate-200 backdrop-blur transition hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <Search size={16} />
                Explore Schedule
              </button>
            </div>
          </div>

          {!loading && !error && (
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:min-w-[360px]">
              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                  <CalendarCheck size={16} />
                </div>
                <p className="text-2xl font-black text-white">
                  {events.length}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Total Events
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">
                  <Clock size={16} />
                </div>
                <p className="text-2xl font-black text-white">
                  {stats.upcomingCount}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Upcoming
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-400/15 text-violet-300">
                  <Store size={16} />
                </div>
                <p className="text-2xl font-black text-white">
                  {stats.totalShops}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Event Shops
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Admin Create / Edit Studio */}
      {isAdmin && showForm && (
        <EventFormPanel
          formData={formData}
          editingEventId={editingEventId}
          imagePreview={imagePreview}
          hasNewImageFile={Boolean(imageFile)}
          submitting={submitting}
          onInputChange={handleInputChange}
          onFieldValue={handleFieldValue}
          onImageChange={handleImageChange}
          onClearNewImage={() => setImageFile(null)}
          onSubmit={handleCreateEvent}
          onCancel={() => {
            resetForm()
            setShowForm(false)
          }}
        />
      )}

      {/* Discovery Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              Explore & Discover
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Campus Event Calendar
            </h2>
          </div>

          {!loading && !error && (
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2">
              <MapPin size={15} className="text-cyan-300" />
              <span className="text-sm font-bold text-cyan-200">
                {filteredEvents.length}{' '}
                {filteredEvents.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-3xl border border-slate-700/60 bg-[#142238]/90 p-4 shadow-xl shadow-black/15 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search events by title, venue or details... (Press /)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-slate-700/80 bg-[#0d1829] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-cyan-400/15 hover:text-cyan-300"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0d1829] px-3.5 py-2.5 sm:flex-none">
                <ArrowUpDown size={15} className="shrink-0 text-cyan-300" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort events"
                  className="w-full bg-transparent text-sm font-semibold text-slate-200 outline-none sm:w-40"
                >
                  <option value="soonest" className="bg-[#0d1829]">
                    Soonest First
                  </option>
                  <option value="newest" className="bg-[#0d1829]">
                    Recently Added
                  </option>
                  <option value="shops" className="bg-[#0d1829]">
                    Most Shops
                  </option>
                  <option value="name" className="bg-[#0d1829]">
                    Name (A–Z)
                  </option>
                </select>
              </div>

              <div className="hidden items-center rounded-2xl border border-slate-700/80 bg-[#0d1829] p-1 sm:flex">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  title="Grid view"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    viewMode === 'grid'
                      ? 'bg-cyan-400/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  title="List view"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    viewMode === 'list'
                      ? 'bg-cyan-400/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <List size={17} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {filterChips.map((chip) => {
                const Icon = chip.icon
                const active = statusFilter === chip.key
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setStatusFilter(chip.key)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200 shadow-sm'
                        : 'border-white/[0.08] bg-[#0d1829]/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <Icon size={13} />
                    {chip.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-cyan-400/20 text-cyan-200'
                          : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {chip.count}
                    </span>
                  </button>
                )
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  setSortBy('soonest')
                }}
                className="text-xs font-bold text-cyan-300 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Event Grid / List */}
      {loading ? (
        <EventSkeleton viewMode={viewMode} />
      ) : error ? (
        <div className="rounded-3xl border border-rose-500/20 bg-slate-900 px-6 py-16 text-center shadow-sm">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/10 bg-rose-400/10">
            <AlertCircle size={27} className="text-rose-400" />
          </span>
          <h3 className="text-lg font-extrabold text-white">
            Unable to load events
          </h3>
          <p className="mt-2 text-sm text-slate-400">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div
          className={
            viewMode === 'list'
              ? 'space-y-5'
              : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              viewMode={viewMode}
              isAdmin={isAdmin}
              onEdit={handleEditEvent}
              onDelete={(ev) => setEventToDelete(ev)}
              onView={(ev) => navigate(`/events/${ev.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/70 px-6 py-20 text-center shadow-sm">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10">
            {events.length === 0 ? (
              <ImageIcon size={29} className="text-cyan-400" />
            ) : (
              <SlidersHorizontal size={29} className="text-cyan-400" />
            )}
          </span>
          <h3 className="text-xl font-extrabold text-white">
            {events.length === 0
              ? 'No events available yet'
              : 'No events match your filters'}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
            {events.length === 0
              ? 'There are no events to show right now. Check back later for exciting campus activities.'
              : 'Try adjusting your search keywords or switching date filters.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('all')
                setSortBy('soonest')
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-2.5 text-sm font-bold text-[#06202a] transition hover:brightness-110"
            >
              <X size={15} />
              Reset Filters
            </button>
          )}
        </div>
      )}

      <DeleteEventModal
        event={eventToDelete}
        deleting={deleting}
        onConfirm={confirmDeleteEvent}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  )
}
