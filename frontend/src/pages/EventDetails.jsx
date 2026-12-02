
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Share2,
  Store,
  Plus,
  Sparkles,
  CalendarCheck,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Building2,
  ChevronRight,
} from 'lucide-react'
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

function formatDate(date) {
  if (!date) return 'Date not specified'

  const [year, month, day] = String(date)
    .split('T')[0]
    .split('-')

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
  if (!time) return 'Not specified'

  const [hour, minute] = String(time).split(':')
  const date = new Date()

  date.setHours(Number(hour), Number(minute), 0, 0)

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="group flex items-start gap-4 rounded-2xl border border-white/[0.07] bg-[#0b1629] p-4 transition hover:border-cyan-400/20 hover:bg-[#101e34]">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10">
        <Icon size={20} className="text-cyan-300" />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-bold text-slate-200 md:text-base">
          {value}
        </p>
      </div>
    </div>
  )
}

function ShopCard({ shop }) {
  return (
    <div className="group rounded-3xl border border-white/[0.08] bg-[#111c30] p-5 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:shadow-xl hover:shadow-cyan-950/10">
      <div className="flex items-center gap-4">
        {shop.logo_url ? (
          <img
            src={getImageUrl(shop.logo_url)}
            alt={shop.name}
            className="h-16 w-16 rounded-2xl border border-white/10 object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
            <Store size={27} className="text-cyan-300" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-extrabold text-white transition-colors group-hover:text-cyan-300">
            {shop.name}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
            <MapPin size={14} className="shrink-0 text-cyan-400" />
            <span className="truncate">
              {shop.location || 'Campus Shop'}
            </span>
          </p>
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition group-hover:border-cyan-400/20 group-hover:bg-cyan-400/10">
          <ChevronRight size={18} className="text-slate-400 group-hover:text-cyan-300" />
        </span>
      </div>

      {shop.description && (
        <p className="mt-5 line-clamp-2 border-t border-white/[0.07] pt-4 text-sm leading-relaxed text-slate-400">
          {shop.description}
        </p>
      )}

      <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
        <CheckCircle2 size={15} />
        Participating Shop
      </div>
    </div>
  )
}

function EventDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse pb-14">
      <div className="mb-7 h-5 w-32 rounded bg-white/10" />

      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111c30]">
        <div className="h-64 bg-white/[0.06] md:h-96" />

        <div className="space-y-5 p-7 md:p-10">
          <div className="h-5 w-32 rounded-full bg-white/10" />
          <div className="h-9 w-2/3 rounded-lg bg-white/10" />
          <div className="h-4 w-full rounded bg-white/[0.06]" />
          <div className="h-4 w-4/5 rounded bg-white/[0.06]" />

          <div className="grid gap-4 pt-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map(item => (
              <div key={item} className="h-20 rounded-2xl bg-white/[0.06]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [event, setEvent] = useState(null)
  const [shops, setShops] = useState([])
  const [selectedShop, setSelectedShop] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addingShop, setAddingShop] = useState(false)

  const fetchEvent = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(`/events/${id}`)

      if (response.data.success) {
        setEvent(response.data.data)
      } else {
        setError(response.data.message || 'Failed to load event.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load event details.'
      )
    } finally {
      setLoading(false)
    }
  }

  const fetchShops = async () => {
    try {
      const response = await api.get('/shops')

      if (response.data.success) {
        setShops(response.data.shops || [])
      }
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to load shops.'
      )
    }
  }

  useEffect(() => {
    fetchEvent()
  }, [id])

  useEffect(() => {
    if (isAdmin) {
      fetchShops()
    }
  }, [isAdmin])

  const handleAddShop = async e => {
    e.preventDefault()

    if (!selectedShop) {
      alert('Please select a shop.')
      return
    }

    try {
      setAddingShop(true)

      const response = await api.post(`/events/${id}/shops`, {
        shop_id: Number(selectedShop),
      })

      if (response.data.success) {
        alert('Shop added to event successfully!')
        setSelectedShop('')
        await fetchEvent()
      }
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to add shop to event.'
      )
    } finally {
      setAddingShop(false)
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: event.name,
          text: event.description || '',
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        alert('Event link copied!')
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        alert('Unable to share event.')
      }
    }
  }

  if (loading) {
    return <EventDetailsSkeleton />
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20">
        <div className="rounded-3xl border border-white/[0.08] bg-[#111c30] px-6 py-16 text-center shadow-xl">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10">
            <AlertCircle size={30} className="text-red-300" />
          </span>

          <h2 className="text-2xl font-extrabold text-white">
            {error || 'Event Not Found'}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            We couldn't find the event you're looking for.
          </p>

          <button
            onClick={() => navigate('/events')}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            <ArrowLeft size={17} />
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  const availableShops = shops.filter(
    shop => !event.shops?.some(
      eventShop => Number(eventShop.id) === Number(shop.id)
    )
  )

  return (
    <div className="mx-auto max-w-6xl px-1 pb-14">
      <button
        onClick={() => navigate('/events')}
        className="group mb-7 inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition-colors hover:text-cyan-300"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#111c30] transition group-hover:border-cyan-400/20 group-hover:bg-cyan-400/10">
          <ArrowLeft size={17} />
        </span>
        Back to Events
      </button>

      {/* Event hero and details */}
      <article className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#111c30] shadow-2xl shadow-black/20">
        <div className="relative h-64 bg-gradient-to-br from-[#123b52] via-[#12334b] to-[#172342] sm:h-80 md:h-[430px]">
          {event.image_url ? (
            <img
              src={getImageUrl(event.image_url)}
              alt={event.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center">
              <CalendarDays size={85} className="text-cyan-200/70" />
              <p className="mt-4 text-lg font-bold text-white">
                CampusBite Event
              </p>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#07111f] via-[#07111f]/20 to-transparent" />

          <div className="absolute left-5 top-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-[#0b1728]/80 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-cyan-200 shadow-lg backdrop-blur-md">
              <Sparkles size={14} />
              Campus Event
            </span>
          </div>

          <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">
              CAMPUSBITE COMMUNITY
            </p>

            <h1 className="max-w-3xl text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
              {event.name}
            </h1>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <CalendarCheck size={16} />
                Event Overview
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                About this event
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-400 md:text-base">
                {event.description || 'No description available.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
              >
                <Share2 size={17} />
                Share Event
              </button>

              <button
                onClick={() => navigate('/events')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-950/30 transition hover:brightness-110"
              >
                Explore Events
                <ArrowLeft size={16} className="rotate-180" />
              </button>
            </div>
          </div>

          {/* Event information */}
          <div className="mt-9">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10">
                <CalendarDays size={17} className="text-cyan-300" />
              </span>
              <h3 className="font-extrabold text-white">
                Event Information
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={CalendarDays}
                label="Event Date"
                value={formatDate(event.event_date)}
              />

              <DetailItem
                icon={Clock}
                label="Event Time"
                value={
                  event.start_time
                    ? `${formatTime(event.start_time)}${event.end_time ? ` - ${formatTime(event.end_time)}` : ''}`
                    : 'Not specified'
                }
              />

              <DetailItem
                icon={MapPin}
                label="Location"
                value={event.location || 'Not specified'}
              />

              <DetailItem
                icon={Users}
                label="Organizer"
                value={event.created_by_name || 'CampusBite Admin'}
              />
            </div>
          </div>
        </div>
      </article>

      {/* Participating shops */}
      <section className="mt-12">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              Event Partners
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Participating Shops
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Discover the campus shops participating in this event.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2.5 text-sm font-bold text-cyan-300">
            <Store size={17} />
            {event.shops?.length || 0} Shops
          </span>
        </div>

        {/* Admin add shop */}
        {isAdmin && (
          <form
            onSubmit={handleAddShop}
            className="mb-7 rounded-3xl border border-white/[0.08] bg-[#111c30] p-6 shadow-lg shadow-black/10 md:p-7"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/10">
                <Building2 size={21} className="text-violet-300" />
              </span>

              <div>
                <h3 className="font-extrabold text-white">
                  Add a Participating Shop
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Select a shop to include in this event.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={selectedShop}
                onChange={e => setSelectedShop(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0b1629] px-4 py-3.5 text-sm text-slate-300 outline-none transition focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10"
              >
                <option value="">Select a shop</option>

                {availableShops.map(shop => (
                  <option key={shop.id} value={shop.id}>
                    {shop.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!selectedShop || addingShop}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingShop ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}
                {addingShop ? 'Adding...' : 'Add Shop'}
              </button>
            </div>

            {availableShops.length === 0 && (
              <p className="mt-4 text-sm text-slate-500">
                No additional active shops available to add.
              </p>
            )}
          </form>
        )}

        {event.shops?.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {event.shops.map(shop => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/[0.08] bg-[#111c30] px-6 py-16 text-center shadow-lg shadow-black/10">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
              <Store size={30} className="text-cyan-300" />
            </span>

            <h3 className="text-xl font-extrabold text-white">
              No participating shops yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
              Participating campus shops will appear here once they are added to this event.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
