
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  MapPin,
  Clock,
  Search,
  ArrowRight,
  Plus,
  X,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Upload,
  Sparkles,
  CalendarCheck,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/api\/?$/, '')

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl
  }

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
}

const initialFormData = {
  name: '',
  event_date: '',
  start_time: '',
  end_time: '',
  location: '',
  description: '',
  image_url: '',
}

function formatDate(date) {
  if (!date) return 'Date not specified'

  const [year, month, day] = String(date).split('T')[0].split('-')

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatTime(time) {
  if (!time) return 'Time not specified'

  const [hour, minute] = String(time).split(':')
  const date = new Date()

  date.setHours(Number(hour), Number(minute), 0, 0)

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

const inputClass =
  'w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10'

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-7">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm text-slate-400">
          {description}
        </p>
      )}
    </div>
  )
}

function EventCard({ event, isAdmin, onEdit, onDelete, onView }) {
  const eventDate = event.event_date
    ? new Date(`${String(event.event_date).split('T')[0]}T00:00:00`)
    : null

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-900/85 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-950/20">
      <div className="relative h-56 overflow-hidden bg-slate-800">
        {event.image_url ? (
          <img
            src={getImageUrl(event.image_url)}
            alt={event.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-cyan-950">
            <CalendarDays size={55} className="text-cyan-400/70" />
            <span className="mt-3 text-sm font-semibold text-cyan-200/70">
              Campus Event
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-slate-950/20" />

        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/70 px-3 py-1.5 text-xs font-bold text-cyan-200 shadow-lg backdrop-blur-xl">
            <Sparkles size={13} />
            Campus Event
          </span>
        </div>

        <div className="absolute bottom-4 left-4 flex min-w-[68px] flex-col items-center rounded-2xl border border-white/10 bg-slate-950/85 px-3 py-2 text-center shadow-xl backdrop-blur-xl">
          <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
            {eventDate
              ? eventDate.toLocaleDateString('en-US', { month: 'short' })
              : 'DATE'}
          </p>
          <p className="text-2xl font-black leading-tight text-white">
            {eventDate ? eventDate.getDate() : '--'}
          </p>
        </div>

        <div className="absolute bottom-5 right-4 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
          Community
        </div>
      </div>

      <div className="p-5 md:p-6">
        <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-white transition-colors group-hover:text-cyan-300">
          {event.name}
        </h3>

        <p className="mb-5 mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-400">
          {event.description || 'Join us for this exciting campus event.'}
        </p>

        <div className="space-y-3 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3 text-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10">
              <CalendarDays size={17} className="text-cyan-400" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Event date
              </p>
              <p className="font-semibold text-slate-200">
                {formatDate(event.event_date)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-400/10">
              <Clock size={17} className="text-violet-400" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Event time
              </p>
              <p className="font-semibold text-slate-200">
                {event.start_time
                  ? `${formatTime(event.start_time)}${event.end_time ? ` - ${formatTime(event.end_time)}` : ''}`
                  : 'Time not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/10 bg-emerald-400/10">
              <MapPin size={17} className="text-emerald-400" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Location
              </p>
              <p className="truncate font-semibold text-slate-200">
                {event.location || 'Location not specified'}
              </p>
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => onEdit(event)}
              className="flex items-center justify-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 py-3 text-sm font-bold text-blue-300 transition hover:border-blue-400/40 hover:bg-blue-500/20"
            >
              <Pencil size={15} />
              Edit
            </button>

            <button
              onClick={() => onDelete(event)}
              className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 py-3 text-sm font-bold text-rose-300 transition hover:border-rose-400/40 hover:bg-rose-500/20"
            >
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        )}

        <button
          onClick={() => onView(event)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:from-cyan-400 hover:to-teal-400"
        >
          Explore Event
          <ArrowRight size={17} />
        </button>
      </div>
    </article>
  )
}

function EventSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map(item => (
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

export default function Events() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const navigate = useNavigate()

  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingEventId, setEditingEventId] = useState(null)

  const [formData, setFormData] = useState(initialFormData)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (imageFile) {
      const previewUrl = URL.createObjectURL(imageFile)
      setImagePreview(previewUrl)

      return () => URL.revokeObjectURL(previewUrl)
    }

    setImagePreview(
      formData.image_url ? getImageUrl(formData.image_url) : ''
    )
  }, [imageFile, formData.image_url])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/events')

      if (response.data.success) {
        setEvents(response.data.data || [])
      } else {
        setError(response.data.message || 'Failed to load events.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load events.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const resetForm = () => {
    setFormData(initialFormData)
    setImageFile(null)
    setEditingEventId(null)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      alert('Only JPG, JPEG, PNG and WEBP images are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size cannot exceed 5 MB.')
      e.target.value = ''
      return
    }

    setImageFile(file)
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()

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
        alert(
          editingEventId
            ? 'Event updated successfully!'
            : 'Event created successfully!'
        )

        resetForm()
        setShowForm(false)
        await fetchEvents()
      }
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to save event.'
      )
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
      start_time: event.start_time
        ? String(event.start_time).slice(0, 5)
        : '',
      end_time: event.end_time
        ? String(event.end_time).slice(0, 5)
        : '',
      location: event.location || '',
      description: event.description || '',
      image_url: event.image_url || '',
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      const response = await api.delete(`/events/${event.id}`)

      if (response.data.success) {
        alert('Event deleted successfully!')

        setEvents(prev =>
          prev.filter(item => item.id !== event.id)
        )
      }
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to delete event.'
      )
    }
  }

  const filteredEvents = events.filter(event => {
    const searchText = search.toLowerCase().trim()

    return (
      event.name?.toLowerCase().includes(searchText) ||
      event.location?.toLowerCase().includes(searchText) ||
      event.description?.toLowerCase().includes(searchText)
    )
  })

  return (
    <div className="mx-auto max-w-7xl px-1 pb-14">
      <section className="relative mb-10 overflow-hidden rounded-[2rem] border border-slate-700/50 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 px-7 py-10 shadow-2xl shadow-black/20 md:px-12 md:py-14">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-cyan-400/10" />
        <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold tracking-wider text-cyan-200">
            <Sparkles size={14} />
            CAMPUSBITE COMMUNITY
          </div>

          <h1 className="text-4xl font-black leading-tight tracking-tight text-white md:text-5xl">
            Campus Events
            <span className="block bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent">
              Make memories together.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
            Discover food festivals, competitions and exciting events happening around your campus. Find your next campus experience.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 backdrop-blur">
              <CalendarCheck size={18} className="text-cyan-300" />
              {events.length} Events
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 backdrop-blur">
              <MapPin size={18} className="text-teal-300" />
              Campus Community
            </div>
          </div>
        </div>
      </section>

      {isAdmin && (
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => {
              if (showForm) {
                resetForm()
              }
              setShowForm(!showForm)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3.5 font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:from-cyan-400 hover:to-teal-400"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? 'Close Form' : 'Create Event'}
          </button>
        </div>
      )}

      {isAdmin && showForm && (
        <form
          onSubmit={handleCreateEvent}
          className="mb-10 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl shadow-black/20 md:p-8"
        >
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
                Event Management
              </p>
              <h2 className="text-2xl font-extrabold text-white">
                {editingEventId ? 'Edit Event' : 'Create New Event'}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {editingEventId
                  ? 'Update the event information below.'
                  : 'Share an exciting new event with your campus community.'}
              </p>
            </div>

            <span className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/10 sm:flex">
              <CalendarDays size={23} className="text-cyan-400" />
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Event Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                maxLength={150}
                required
                placeholder="Enter event name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Event Date *
              </label>
              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleInputChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Start Time
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleInputChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                End Time
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleInputChange}
                min={formData.start_time || undefined}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                maxLength={255}
                placeholder="Enter event location"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Describe the event and what participants can expect..."
                className={`${inputClass} resize-y`}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Event Image
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/50 px-5 py-8 text-center transition hover:border-cyan-400/60 hover:bg-cyan-400/5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/10">
                  <Upload size={22} className="text-cyan-400" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-200">
                    Click to upload event image
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    JPG, JPEG, PNG or WEBP · Maximum 5 MB
                  </span>
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imagePreview && (
                <div className="relative mt-4 max-w-lg overflow-hidden rounded-2xl border border-slate-700">
                  <img
                    src={imagePreview}
                    alt="Event preview"
                    className="h-56 w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-slate-950/85 px-3 py-1.5 text-xs font-bold text-slate-200 shadow backdrop-blur">
                    Image Preview
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-800 pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-7 py-3.5 font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:from-cyan-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <CalendarCheck size={17} />
              )}
              {submitting
                ? 'Saving...'
                : editingEventId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>

            <button
              type="button"
              onClick={() => {
                resetForm()
                setShowForm(false)
              }}
              className="rounded-xl border border-slate-700 bg-slate-800 px-6 py-3.5 font-bold text-slate-300 transition hover:bg-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Explore & Discover"
          title="Upcoming Events"
          description="Find something exciting happening in your campus community."
        />

        <div className="relative mb-7 w-full md:w-80">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            size={19}
          />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none shadow-sm transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
          />
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing{' '}
          <span className="font-bold text-white">
            {filteredEvents.length}
          </span>{' '}
          events
        </p>

        {search && (
          <button
            onClick={() => setSearch('')}
            className="text-sm font-bold text-cyan-400 transition hover:text-cyan-300"
          >
            Clear search
          </button>
        )}
      </div>

      {loading ? (
        <EventSkeleton />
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
            onClick={fetchEvents}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onEdit={handleEditEvent}
              onDelete={handleDeleteEvent}
              onView={event => navigate(`/events/${event.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 px-6 py-20 text-center shadow-sm">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/10">
            {search ? (
              <Search size={29} className="text-cyan-400" />
            ) : (
              <ImageIcon size={29} className="text-cyan-400" />
            )}
          </span>
          <h3 className="text-xl font-extrabold text-white">
            {search ? 'No matching events' : 'No events available yet'}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
            {search
              ? 'Try searching with another event name, location or keyword.'
              : 'There are no events to show right now. Check back later for exciting campus activities.'}
          </p>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="mt-6 text-sm font-bold text-cyan-400 transition hover:text-cyan-300"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  )
}
