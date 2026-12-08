import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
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
  UserPlus,
  Trash2,
  UtensilsCrossed,
  ExternalLink,
  ChevronDown,
  Search,
  Mail,
  Phone,
  ChevronRight,
  CalendarPlus,
  X,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { getImageUrl } from '../utils/imageUrl'
import {
  downloadEventIcs,
  formatDuration,
  formatEventDate,
  formatEventTime,
  getEventStatus,
} from '../components/events/eventUtils'

function DetailItem({ icon: Icon, label, value, subtext }) {
  return (
    <div className="group flex items-start gap-4 rounded-2xl border border-white/[0.07] bg-[#0b1629] p-4 transition hover:border-cyan-400/25 hover:bg-[#101e34]">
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
        {subtext && (
          <p className="mt-0.5 text-xs font-medium text-cyan-300/80">
            {subtext}
          </p>
        )}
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
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-20 rounded-2xl bg-white/[0.06]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function RemoveParticipantModal({
  participant,
  removing,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!participant) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !removing) onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [participant, removing, onCancel])

  if (!participant) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !removing && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm participant removal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-rose-400/20 bg-[#121f34] p-6 shadow-2xl"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/15 text-rose-400">
          <Trash2 size={22} />
        </div>

        <h3 className="mt-4 text-xl font-extrabold text-white">
          Remove {participant.user_name}?
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          This will remove them from this event and deactivate their event shop.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={removing}
            onClick={onCancel}
            className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={removing}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-rose-400 disabled:opacity-60"
          >
            {removing ? (
              <RefreshCw size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {removing ? 'Removing...' : 'Remove Participant'}
          </button>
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [heroImageFailed, setHeroImageFailed] = useState(false)

  const [participants, setParticipants] = useState([])
  const [eligibleUsers, setEligibleUsers] = useState([])
  const [selectedParticipant, setSelectedParticipant] = useState('')
  const [participantSearch, setParticipantSearch] = useState('')
  const [participantDropdownOpen, setParticipantDropdownOpen] = useState(false)
  const [addingParticipant, setAddingParticipant] = useState(false)
  const [participantToRemove, setParticipantToRemove] = useState(null)
  const [removingParticipant, setRemovingParticipant] = useState(false)
  const [expandedParticipantShopId, setExpandedParticipantShopId] =
    useState(null)
  const [shopSearch, setShopSearch] = useState('')

  const refreshEvent = useCallback(async () => {
    try {
      setError('')
      const response = await api.get(`/events/${id}`)
      if (response.data.success) {
        setEvent(response.data.data)
        setHeroImageFailed(false)
      } else {
        setError(response.data.message || 'Failed to load event.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load event details.')
    } finally {
      setLoading(false)
    }
  }, [id])

  const refreshParticipants = useCallback(async () => {
    try {
      const response = await api.get(`/events/${id}/participants`)
      if (response.data.success) {
        setParticipants(response.data.participants || [])
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to load event participants.'
      )
    }
  }, [id])

  useEffect(() => {
    let cancelled = false

    const initEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`)
        if (cancelled) return

        if (response.data.success) {
          setEvent(response.data.data)
          setHeroImageFailed(false)
          setError('')
        } else {
          setError(response.data.message || 'Failed to load event.')
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Unable to load event details.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    initEvent()
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!isAdmin) return
    let cancelled = false

    const initAdminData = async () => {
      try {
        const [partRes, usersRes] = await Promise.all([
          api.get(`/events/${id}/participants`),
          api.get('/admin/users?page=1&limit=100'),
        ])

        if (cancelled) return

        if (partRes.data.success) {
          setParticipants(partRes.data.participants || [])
        }
        if (usersRes.data.success) {
          setEligibleUsers(
            (usersRes.data.users || []).filter(
              (account) =>
                account.status === 'active' &&
                ['student', 'shop_owner'].includes(account.role)
            )
          )
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err.response?.data?.message || 'Failed to load admin event data.'
          )
        }
      }
    }

    initAdminData()
    return () => {
      cancelled = true
    }
  }, [isAdmin, id])

  const handleAddParticipant = async (e) => {
    e.preventDefault()

    if (!selectedParticipant) {
      toast.error('Please select a student or shop owner.')
      return
    }

    try {
      setAddingParticipant(true)

      const response = await api.post(`/events/${id}/participants`, {
        user_id: Number(selectedParticipant),
      })

      if (response.data.success) {
        toast.success(
          response.data.message || 'Participant added successfully.'
        )
        setSelectedParticipant('')
        setParticipantSearch('')
        setParticipantDropdownOpen(false)

        await Promise.all([refreshParticipants(), refreshEvent()])
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add participant.')
    } finally {
      setAddingParticipant(false)
    }
  }

  const confirmRemoveParticipant = async () => {
    if (!participantToRemove) return

    try {
      setRemovingParticipant(true)

      const response = await api.delete(
        `/events/${id}/participants/${participantToRemove.user_id}`
      )

      if (response.data.success) {
        toast.success(response.data.message || 'Participant removed.')
        setParticipantToRemove(null)
        await Promise.all([refreshParticipants(), refreshEvent()])
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to remove participant.'
      )
    } finally {
      setRemovingParticipant(false)
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share && event?.name) {
        await navigator.share({
          title: event.name,
          text: event.description || '',
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Event link copied to clipboard!')
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(window.location.href)
          toast.success('Event link copied to clipboard!')
        } catch {
          toast.error('Unable to share event.')
        }
      }
    }
  }

  const handleAddToCalendar = () => {
    if (downloadEventIcs(event)) {
      toast.success('Calendar invite (.ics) downloaded.')
    } else {
      toast.error('No valid event date available for calendar export.')
    }
  }

  const participantShops = useMemo(
    () => event?.participant_shops || [],
    [event]
  )

  const filteredShops = useMemo(() => {
    const q = shopSearch.trim().toLowerCase()
    if (!q) return participantShops

    return participantShops.filter((shop) => {
      const shopMatch =
        shop.name?.toLowerCase().includes(q) ||
        shop.participant_name?.toLowerCase().includes(q) ||
        shop.location?.toLowerCase().includes(q) ||
        shop.description?.toLowerCase().includes(q)

      const dishMatch = (shop.food_items || []).some((item) =>
        item.name?.toLowerCase().includes(q)
      )

      return shopMatch || dishMatch
    })
  }, [participantShops, shopSearch])

  const myParticipantShop = useMemo(
    () =>
      participantShops.find(
        (shop) => Number(shop.user_id) === Number(user?.id)
      ),
    [participantShops, user?.id]
  )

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
            We couldn&apos;t find the event you&apos;re looking for.
          </p>

          <button
            type="button"
            onClick={() => navigate('/events')}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-sm font-bold text-[#06202a] transition hover:brightness-110"
          >
            <ArrowLeft size={17} />
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  const activeParticipants = participants.filter(
    (participant) => participant.status === 'active'
  )

  const availableParticipants = eligibleUsers.filter(
    (account) =>
      !activeParticipants.some(
        (participant) => Number(participant.user_id) === Number(account.id)
      )
  )

  const filteredParticipants = availableParticipants.filter((account) => {
    const query = participantSearch.trim().toLowerCase()
    return (
      !query ||
      String(account.name || '').toLowerCase().includes(query) ||
      String(account.id).includes(query)
    )
  })

  const status = getEventStatus(event)
  const duration = formatDuration(event.start_time, event.end_time)
  const totalDishes = participantShops.reduce(
    (sum, s) => sum + (s.food_items?.length || 0),
    0
  )
  const heroImageUrl = getImageUrl(event.image_url)

  return (
    <div className="mx-auto max-w-6xl px-1 pb-14">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="group inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition-colors hover:text-cyan-300"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#111c30] transition group-hover:border-cyan-400/20 group-hover:bg-cyan-400/10">
            <ArrowLeft size={17} />
          </span>
          Back to Events
        </button>

        {myParticipantShop && (
          <button
            type="button"
            onClick={() => navigate(`/events/${id}/my-shop`)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-4 py-2 text-xs font-extrabold text-[#06202a] shadow-lg transition hover:brightness-110"
          >
            <Store size={14} />
            Manage My Event Shop
            <ExternalLink size={13} />
          </button>
        )}
      </div>

      {/* Hero Card */}
      <article className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#111c30] shadow-2xl shadow-black/25">
        <div className="relative h-64 bg-gradient-to-br from-[#123b52] via-[#12334b] to-[#172342] sm:h-80 md:h-[430px]">
          {heroImageUrl && !heroImageFailed ? (
            <img
              src={heroImageUrl}
              alt={event.name}
              onError={() => setHeroImageFailed(true)}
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

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07111f] via-[#07111f]/25 to-black/20" />

          <div className="absolute left-5 right-5 top-5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-[#0b1728]/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-200 shadow-lg backdrop-blur-md">
              <Sparkles size={13} />
              Campus Event
            </span>

            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold shadow-lg backdrop-blur-md ${
                status.key === 'live' || status.key === 'today'
                  ? 'border-emerald-300/35 bg-emerald-500/25 text-emerald-200'
                  : status.isPast
                    ? 'border-slate-400/25 bg-slate-900/85 text-slate-300'
                    : 'border-teal-300/30 bg-[#0b1728]/85 text-teal-200'
              }`}
            >
              {(status.key === 'live' || status.key === 'today') && (
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              )}
              {status.countdown || status.label}
            </span>
          </div>

          <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-200 sm:text-sm">
              CAMPUSBITE COMMUNITY
            </p>

            <h1 className="max-w-3xl text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
              {event.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-200 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b1728]/70 px-3 py-1 backdrop-blur">
                <Store size={14} className="text-teal-300" />
                {participantShops.length}{' '}
                {participantShops.length === 1 ? 'Shop' : 'Shops'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b1728]/70 px-3 py-1 backdrop-blur">
                <UtensilsCrossed size={14} className="text-cyan-300" />
                {totalDishes} {totalDishes === 1 ? 'Menu Item' : 'Menu Items'}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <CalendarCheck size={16} />
                Event Overview
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                About this event
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-300/90 md:text-base">
                {event.description || 'No description available.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                onClick={handleAddToCalendar}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-400/25 bg-teal-400/10 px-4 py-3 text-sm font-bold text-teal-200 transition hover:bg-teal-400/20"
              >
                <CalendarPlus size={17} />
                Add to Calendar
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-bold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
              >
                <Share2 size={17} />
                Share
              </button>
            </div>
          </div>

          <div className="mt-9">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10">
                <CalendarDays size={17} className="text-cyan-300" />
              </span>
              <h3 className="font-extrabold text-white">Event Information</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={CalendarDays}
                label="Event Date"
                value={formatEventDate(event.event_date)}
                subtext={status.countdown}
              />

              <DetailItem
                icon={Clock}
                label="Event Time"
                value={
                  event.start_time
                    ? `${formatEventTime(event.start_time)}${
                        event.end_time
                          ? ` – ${formatEventTime(event.end_time)}`
                          : ''
                      }`
                    : 'Not specified'
                }
                subtext={duration ? `Duration: ${duration}` : ''}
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

      {/* Admin: Manage Event Participants */}
      {isAdmin && (
        <section className="mt-10 rounded-3xl border border-white/[0.08] bg-[#111c30] p-6 shadow-xl shadow-black/15 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/10">
              <UserPlus size={21} className="text-violet-300" />
            </span>

            <div>
              <h3 className="font-extrabold text-white">
                Manage Event Participants
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Add students or shop owners. Each participant receives an event
                shop.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddParticipant}
            className="mb-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  setParticipantDropdownOpen((open) => !open)
                  setParticipantSearch('')
                }}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#0b1629] px-4 py-3.5 text-left text-sm outline-none transition hover:border-cyan-400/30"
                aria-expanded={participantDropdownOpen}
              >
                <span
                  className={
                    selectedParticipant ? 'text-slate-200' : 'text-slate-500'
                  }
                >
                  {eligibleUsers.find(
                    (account) => String(account.id) === selectedParticipant
                  )?.name || 'Select a student or shop owner'}
                </span>

                <ChevronDown
                  size={18}
                  className={`shrink-0 text-slate-500 transition-transform ${
                    participantDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {participantDropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-700 bg-[#101e32] shadow-2xl">
                  <div className="border-b border-white/[0.07] p-3">
                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0b1629] px-3">
                      <Search size={16} className="text-slate-500" />
                      <input
                        type="search"
                        value={participantSearch}
                        onChange={(e) => setParticipantSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.preventDefault()
                        }}
                        placeholder="Search by name or ID..."
                        className="w-full bg-transparent py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="max-h-60 overflow-y-auto">
                    {filteredParticipants.map((account) => (
                      <button
                        key={account.id}
                        type="button"
                        onClick={() => {
                          setSelectedParticipant(String(account.id))
                          setParticipantDropdownOpen(false)
                          setParticipantSearch('')
                        }}
                        className="flex w-full items-center justify-between border-b border-white/[0.04] px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-300"
                      >
                        <span>{account.name}</span>
                        <span className="text-[10px] capitalize text-slate-500">
                          {account.role?.replace('_', ' ')}
                        </span>
                      </button>
                    ))}

                    {filteredParticipants.length === 0 && (
                      <p className="px-4 py-5 text-center text-sm text-slate-500">
                        No matching participants found.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!selectedParticipant || addingParticipant}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {addingParticipant ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {addingParticipant ? 'Adding...' : 'Add Participant'}
            </button>
          </form>

          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-200">
              Active Participants
            </h4>

            <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-bold text-violet-300">
              {activeParticipants.length} Members
            </span>
          </div>

          {activeParticipants.length > 0 ? (
            <div className="space-y-3">
              {activeParticipants.map((participant) => (
                <div
                  key={participant.participant_id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0b1629] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-200">
                      {participant.user_name}
                    </p>

                    <p className="mt-1 break-all text-sm text-slate-500">
                      {participant.email}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full border border-cyan-400/15 bg-cyan-400/10 px-3 py-1 text-xs capitalize text-cyan-300">
                        {participant.role}
                      </span>

                      <span className="rounded-full border border-white/[0.07] bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                        {participant.shop_name || 'Event shop'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setParticipantToRemove(participant)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-2.5 text-sm font-bold text-rose-300 transition hover:bg-rose-400/15"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 py-8 text-center">
              <Users size={26} className="mx-auto text-slate-600" />
              <p className="mt-3 text-sm text-slate-500">
                No participants have been added to this event yet.
              </p>
            </div>
          )}

          {availableParticipants.length === 0 && (
            <p className="mt-4 text-xs text-slate-500">
              No additional active students or shop owners are available to add.
            </p>
          )}
        </section>
      )}

      {/* Participant Event Shops */}
      <section className="mt-12 space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              Event Marketplace
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Participant Shops
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Explore shops and food items managed by event participants.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2.5 text-sm font-bold text-cyan-300">
            <Store size={17} />
            {filteredShops.length} of {participantShops.length} Shops
          </span>
        </div>

        {participantShops.length > 0 && (
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={shopSearch}
              onChange={(e) => setShopSearch(e.target.value)}
              placeholder="Search participant shops or dishes at this event..."
              className="w-full rounded-2xl border border-slate-700/80 bg-[#111c30] py-3 pl-11 pr-11 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
            />
            {shopSearch && (
              <button
                type="button"
                onClick={() => setShopSearch('')}
                aria-label="Clear participant shop search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
              >
                <X size={15} />
              </button>
            )}
          </div>
        )}

        {participantShops.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.08] bg-[#111c30] px-6 py-16 text-center shadow-lg shadow-black/10">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
              <Store size={30} className="text-cyan-300" />
            </span>

            <h3 className="text-xl font-extrabold text-white">
              No participant shops yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
              Event participant shops will appear here once participants are
              added.
            </p>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#111c30]/70 px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-300">
              No participant shops or dishes match &ldquo;{shopSearch}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setShopSearch('')}
              className="mt-3 text-xs font-bold text-cyan-300 hover:underline"
            >
              Show all shops
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredShops.map((shop) => {
              const isMyShop = Number(user?.id) === Number(shop.user_id)
              const isExpanded =
                expandedParticipantShopId === shop.event_shop_id

              return (
                <article
                  key={shop.event_shop_id}
                  className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111c30] shadow-lg shadow-black/10 transition-all duration-300 hover:border-cyan-400/25"
                >
                  <div className="p-5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedParticipantShopId((current) =>
                          current === shop.event_shop_id
                            ? null
                            : shop.event_shop_id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="flex w-full items-start gap-4 text-left"
                    >
                      {shop.logo_url ? (
                        <img
                          src={getImageUrl(shop.logo_url)}
                          alt={`${shop.name} logo`}
                          className="h-16 w-16 shrink-0 rounded-2xl border border-white/10 object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
                          <Store size={27} className="text-cyan-300" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-lg font-extrabold text-white transition-colors hover:text-cyan-300">
                            {shop.name}
                          </h3>
                          <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                            {shop.food_items?.length || 0} dishes
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          Managed by {shop.participant_name}
                        </p>

                        {shop.location && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                            <MapPin
                              size={13}
                              className="shrink-0 text-cyan-400"
                            />
                            {shop.location}
                          </p>
                        )}
                      </div>

                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-400 transition">
                        {isExpanded ? (
                          <ChevronDown size={18} />
                        ) : (
                          <ChevronRight size={18} />
                        )}
                      </span>
                    </button>

                    {shop.description && (
                      <p className="mt-4 border-t border-white/[0.07] pt-4 text-sm leading-6 text-slate-400">
                        {shop.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                      {shop.contact_phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={13} className="text-emerald-400" />
                          {shop.contact_phone}
                        </span>
                      )}

                      {shop.contact_email && (
                        <span className="inline-flex items-center gap-1.5 break-all">
                          <Mail size={13} className="text-violet-400" />
                          {shop.contact_email}
                        </span>
                      )}

                      {shop.opening_hours && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={13} className="text-cyan-400" />
                          {shop.opening_hours}
                        </span>
                      )}
                    </div>

                    {isMyShop && (
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${id}/my-shop`)}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2.5 text-xs font-extrabold text-[#06202a] transition hover:brightness-110"
                      >
                        Manage Your Event Shop
                        <ExternalLink size={14} />
                      </button>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="border-t border-white/[0.07] bg-[#0b1629] p-5">
                      <h4 className="mb-4 flex items-center gap-2 font-bold text-slate-200">
                        <UtensilsCrossed size={17} className="text-cyan-300" />
                        Menu ({shop.food_items?.length || 0})
                      </h4>

                      {shop.food_items?.length > 0 ? (
                        <div className="space-y-3">
                          {shop.food_items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#111c30] p-3"
                            >
                              {item.image_url ? (
                                <img
                                  src={getImageUrl(item.image_url)}
                                  alt={item.name}
                                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04]">
                                  <Store size={20} className="text-slate-500" />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-slate-200">
                                  {item.name}
                                </p>

                                {item.description && (
                                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                    {item.description}
                                  </p>
                                )}

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-cyan-300">
                                    ৳{item.final_price ?? item.price}
                                  </span>

                                  {Number(item.discount_percent) > 0 && (
                                    <span className="text-xs text-slate-500 line-through">
                                      ৳{item.price}
                                    </span>
                                  )}

                                  {Number(item.discount_percent) > 0 && (
                                    <span className="text-xs font-semibold text-emerald-400">
                                      {item.discount_percent}% off
                                    </span>
                                  )}
                                </div>
                              </div>

                              <span
                                className={`shrink-0 text-[10px] font-bold ${
                                  Number(item.is_available) === 1
                                    ? 'text-emerald-400'
                                    : 'text-rose-400'
                                }`}
                              >
                                {Number(item.is_available) === 1
                                  ? 'Available'
                                  : 'Unavailable'}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          This shop has not added any menu items yet.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <RemoveParticipantModal
        participant={participantToRemove}
        removing={removingParticipant}
        onConfirm={confirmRemoveParticipant}
        onCancel={() => setParticipantToRemove(null)}
      />
    </div>
  )
}
