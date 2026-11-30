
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
  UserPlus,
  Trash2,
  UtensilsCrossed,
  ExternalLink,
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
    <div className="flex items-start gap-4 rounded-2xl bg-white border border-gray-100 p-4">
      <span className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
        <Icon size={20} className="text-orange-600" />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {label}
        </p>
        <p className="text-sm md:text-base font-bold text-gray-800 mt-1 break-words">
          {value}
        </p>
      </div>
    </div>
  )
}

function EventDetailsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto pb-14 animate-pulse">
      <div className="h-5 w-32 bg-gray-200 rounded mb-7" />
      <div className="bg-white rounded-3xl overflow-hidden border border-gray-100">
        <div className="h-64 md:h-96 bg-gray-200" />
        <div className="p-7 md:p-10 space-y-5">
          <div className="h-5 w-32 bg-gray-200 rounded-full" />
          <div className="h-9 w-2/3 bg-gray-200 rounded-lg" />
          <div className="h-4 w-full bg-gray-100 rounded" />
          <div className="h-4 w-4/5 bg-gray-100 rounded" />
          <div className="grid sm:grid-cols-2 gap-4 pt-5">
            {[1, 2, 3, 4].map(item => (
              <div key={item} className="h-20 bg-gray-100 rounded-2xl" />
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [participants, setParticipants] = useState([])
  const [eligibleUsers, setEligibleUsers] = useState([])
  const [selectedParticipant, setSelectedParticipant] = useState('')
  const [participantSearch, setParticipantSearch] = useState('')
  const [participantDropdownOpen, setParticipantDropdownOpen] = useState(false)
  const [addingParticipant, setAddingParticipant] = useState(false)
  const [removingParticipantId, setRemovingParticipantId] = useState(null)
  const [expandedParticipantShopId, setExpandedParticipantShopId] = useState(null)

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

const fetchParticipants = async () => {
    try {
      const response = await api.get(`/events/${id}/participants`)

      if (response.data.success) {
        setParticipants(response.data.participants || [])
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load event participants.')
    }
  }

  const fetchEligibleUsers = async () => {
    try {
      const response = await api.get('/admin/users?page=1&limit=100')

      if (response.data.success) {
        setEligibleUsers(
          (response.data.users || []).filter(
            account =>
              account.status === 'active' &&
              ['student', 'shop_owner'].includes(account.role)
          )
        )
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load eligible users.')
    }
  }

  const handleAddParticipant = async (e) => {
    e.preventDefault()

    if (!selectedParticipant) {
      alert('Please select a student or shop owner.')
      return
    }

    try {
      setAddingParticipant(true)

      const response = await api.post(`/events/${id}/participants`, {
        user_id: Number(selectedParticipant),
      })

      if (response.data.success) {
        alert(response.data.message || 'Participant added successfully.')
        setSelectedParticipant('')
        setParticipantSearch('')
        setParticipantDropdownOpen(false)
        setParticipantSearch('')
        await Promise.all([fetchParticipants(), fetchEvent()])
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add participant.')
    } finally {
      setAddingParticipant(false)
    }
  }

  const handleRemoveParticipant = async (userId) => {
    if (!window.confirm('Remove this participant and deactivate their event shop?')) {
      return
    }

    try {
      setRemovingParticipantId(userId)

      const response = await api.delete(
        `/events/${id}/participants/${userId}`
      )

      if (response.data.success) {
        alert(response.data.message || 'Participant removed.')
        await Promise.all([fetchParticipants(), fetchEvent()])
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove participant.')
    } finally {
      setRemovingParticipantId(null)
    }
  }
  useEffect(() => {
    // Fetch event data after the component mounts or event ID changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (isAdmin) {
      // Fetch admin-only data after the component mounts.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchParticipants()
      fetchEligibleUsers()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, id])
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
      <div className="max-w-6xl mx-auto py-20 px-4">
        <div className="bg-white border border-gray-100 rounded-3xl px-6 py-16 text-center shadow-sm">
          <span className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto mb-5">
            <AlertCircle size={30} className="text-orange-600" />
          </span>

          <h2 className="text-2xl font-extrabold text-gray-900">
            {error || 'Event Not Found'}
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            We couldn't find the event you're looking for.
          </p>

          <button
            onClick={() => navigate('/events')}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-6 py-3 text-sm font-bold text-white transition"
          >
            <ArrowLeft size={17} />
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  const activeParticipants = participants.filter(
    participant => participant.status === 'active'
  )

  const availableParticipants = eligibleUsers.filter(
    account => !activeParticipants.some(
      participant => Number(participant.user_id) === Number(account.id)
    )
  )

  return (
    <div className="max-w-6xl mx-auto pb-14 px-1">
      <button
        onClick={() => navigate('/events')}
        className="group inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-orange-600 mb-7 transition-colors"
      >
        <span className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center group-hover:border-orange-200 group-hover:bg-orange-50 transition">
          <ArrowLeft size={17} />
        </span>
        Back to Events
      </button>

      <article className="bg-white border border-gray-100 rounded-[2rem] overflow-hidden shadow-sm">
        <div className="relative h-64 sm:h-80 md:h-[430px] bg-gradient-to-br from-orange-400 to-orange-700">
          {event.image_url ? (
            <img
              src={getImageUrl(event.image_url)}
              alt={event.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <CalendarDays size={85} className="text-white/80" />
              <p className="text-white font-bold mt-4 text-lg">
                CampusBite Event
              </p>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />

          <div className="absolute top-5 left-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-orange-700 shadow">
              <Sparkles size={14} />
              Campus Event
            </span>
          </div>

          <div className="absolute bottom-6 left-6 right-6 md:left-10 md:bottom-10">
            <p className="text-sm font-bold text-orange-100 uppercase tracking-[0.2em] mb-3">
              CAMPUSBITE COMMUNITY
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-3xl">
              {event.name}
            </h1>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600 mb-4">
                <CalendarCheck size={16} />
                Event Overview
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                About this event
              </h2>

              <p className="mt-4 text-gray-600 leading-8 whitespace-pre-line text-sm md:text-base">
                {event.description || 'No description available.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-5 py-3 text-sm font-bold text-gray-700 transition"
              >
                <Share2 size={17} />
                Share Event
              </button>

              <button
                onClick={() => navigate('/events')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/15 transition"
              >
                Explore Events
                <ArrowLeft size={16} className="rotate-180" />
              </button>
            </div>
          </div>

          <div className="mt-9">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                <CalendarDays size={17} className="text-orange-600" />
              </span>
              <h3 className="font-extrabold text-gray-900">
                Event Information
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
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

      {/* Admin: manage event participants */}
      {isAdmin && (
        <section className="mt-8 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
              <UserPlus size={21} className="text-orange-600" />
            </span>
            <div>
              <h3 className="font-extrabold text-gray-900">Manage Event Participants</h3>
              <p className="text-xs text-gray-500 mt-1">
                Add students or shop owners. Each participant receives an event shop.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddParticipant} className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex-1 min-w-0 relative">
              <button
                type="button"
                onClick={() => {
                  setParticipantDropdownOpen(open => !open)
                  setParticipantSearch('')
                }}
                className="w-full flex items-center justify-between border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm text-left outline-none focus:border-orange-400"
                aria-expanded={participantDropdownOpen}
              >
                <span className={selectedParticipant ? 'text-gray-900' : 'text-gray-500'}>
                  {eligibleUsers.find(account => String(account.id) === selectedParticipant)?.name || 'Select a student or shop owner'}
                </span>
                <span className="text-gray-500">⌄</span>
              </button>

              {participantDropdownOpen && (
                <div className="absolute z-20 top-full left-0 right-0 mt-2 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
                  <div className="p-2 border-b border-gray-100">
                    <input
                      type="search"
                      value={participantSearch}
                      onChange={e => setParticipantSearch(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') e.preventDefault()
                      }}
                      placeholder="Search by name or ID..."
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-400"
                    />
                  </div>

                  <div className="max-h-60 overflow-y-auto">
                    {availableParticipants
                      .filter(account => {
                        const search = participantSearch.trim().toLowerCase()
                        return (
                          !search ||
                          String(account.name || '').toLowerCase().includes(search) ||
                          String(account.id).includes(search)
                        )
                      })
                      .map(account => (
                        <button
                          key={account.id}
                          type="button"
                          onClick={() => {
                            setSelectedParticipant(String(account.id))
                            setParticipantDropdownOpen(false)
                            setParticipantSearch('')
                          }}
                          className="block w-full px-4 py-3 text-left text-sm text-gray-800 hover:bg-orange-50 transition-colors"
                        >
                          {account.name}
                        </button>
                      ))}

                    {availableParticipants.filter(account => {
                      const search = participantSearch.trim().toLowerCase()
                      return (
                        !search ||
                        String(account.name || '').toLowerCase().includes(search) ||
                        String(account.id).includes(search)
                      )
                    }).length === 0 && (
                      <p className="px-4 py-3 text-sm text-gray-500">
                        No matching participants found.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div><button
              type="submit"
              disabled={!selectedParticipant || addingParticipant}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white px-6 py-3 text-sm font-bold transition"
            >
              {addingParticipant ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {addingParticipant ? 'Adding...' : 'Add Participant'}
            </button>
          </form>

          {activeParticipants.length > 0 ? (
            <div className="space-y-3">
              {activeParticipants.map(participant => (
                <div
                  key={participant.participant_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-gray-100 rounded-2xl p-4"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900">{participant.user_name}</p>
                    <p className="text-sm text-gray-500 break-all">{participant.email}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-xs rounded-full bg-orange-50 text-orange-700 px-3 py-1">
                        {participant.role}
                      </span>
                      <span className="text-xs rounded-full bg-gray-100 text-gray-600 px-3 py-1">
                        {participant.shop_name || 'Event shop'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(participant.user_id)}
                    disabled={removingParticipantId === participant.user_id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 px-4 py-2.5 text-sm font-bold"
                  >
                    {removingParticipantId === participant.user_id ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-6">
              No participants have been added to this event yet.
            </p>
          )}

          {availableParticipants.length === 0 && (
            <p className="text-xs text-gray-400 mt-4">
              No additional active students or shop owners are available to add.
            </p>
          )}
        </section>
      )}

      {/* Participant event shops and their menus */}
      <section className="mt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600 mb-2">
              Event Marketplace
            </p>
            <h2 className="text-2xl font-black text-gray-900">Participant Shops</h2>
            <p className="text-sm text-gray-500 mt-1">
              Explore shops and food items managed by event participants.
            </p>
          </div>
          <span className="text-sm font-semibold text-gray-500">
            {event.participant_shops?.length || 0} shops
          </span>
        </div>

        {event.participant_shops?.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-5">
            {event.participant_shops.map(shop => {
              const isMyShop = Number(user?.id) === Number(shop.user_id)

              return (
                <article
                  key={shop.event_shop_id}
                  className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm"
                >
                  <div className="p-5">
                    <button
                      type="button"
                      onClick={() => setExpandedParticipantShopId(
                        current => current === shop.event_shop_id ? null : shop.event_shop_id
                      )}
                      aria-expanded={expandedParticipantShopId === shop.event_shop_id}
                      className="w-full flex items-start gap-4 text-left"
                    >
                      {shop.logo_url ? (
                        <img
                          src={getImageUrl(shop.logo_url)}
                          alt={`${shop.name} logo`}
                          className="w-16 h-16 rounded-2xl object-cover border border-gray-100"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center">
                          <Store size={27} className="text-orange-500" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h3 className="font-extrabold text-lg text-gray-900 break-words">
                          {shop.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          Managed by {shop.participant_name}
                        </p>
                        {shop.location && (
                          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                            <MapPin size={13} /> {shop.location}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-gray-500 text-lg">
                        {expandedParticipantShopId === shop.event_shop_id ? '−' : '+'}
                      </span>
                    </button>

                    {shop.description && (
                      <p className="text-sm text-gray-600 leading-6 mt-4">
                        {shop.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs text-gray-500">
                      {shop.contact_phone && <span>Phone: {shop.contact_phone}</span>}
                      {shop.contact_email && <span>Email: {shop.contact_email}</span>}
                      {shop.opening_hours && <span>Hours: {shop.opening_hours}</span>}
                    </div>

                    {isMyShop && (
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${id}/my-shop`)}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 text-sm font-bold transition"
                      >
                        Manage Your Event Shop
                        <ExternalLink size={15} />
                      </button>
                    )}
                  </div>

                  {expandedParticipantShopId === shop.event_shop_id && (
                    <div className="border-t border-gray-100 bg-gray-50/70 p-5">
                    <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                      <UtensilsCrossed size={17} className="text-orange-600" />
                      Menu ({shop.food_items?.length || 0})
                    </h4>

                    {shop.food_items?.length > 0 ? (
                      <div className="space-y-3">
                        {shop.food_items.map(item => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl p-3"
                          >
                            {item.image_url ? (
                              <img
                                src={getImageUrl(item.image_url)}
                                alt={item.name}
                                className="w-16 h-16 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center">
                                <Store size={20} className="text-gray-400" />
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-gray-900">{item.name}</p>
                              {item.description && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                  {item.description}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span className="font-extrabold text-orange-600 text-sm">
                                  &#2547;{item.final_price ?? item.price}
                                </span>
                                {Number(item.discount_percent) > 0 && (
                                  <span className="text-xs text-gray-400 line-through">
                                    &#2547;{item.price}
                                  </span>
                                )}
                                {Number(item.discount_percent) > 0 && (
                                  <span className="text-xs text-green-700">
                                    {item.discount_percent}% off
                                  </span>
                                )}
                              </div>
                            </div>

                            <span className={`text-xs font-semibold ${Number(item.is_available) === 1 ? 'text-green-600' : 'text-red-500'}`}>
                              {Number(item.is_available) === 1 ? 'Available' : 'Unavailable'}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">
                        This shop has not added any menu items yet.
                      </p>
                    )}
                  </div>
                  )}
                </article>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-3xl py-12 px-6 text-center shadow-sm">
            <Store size={30} className="text-orange-400 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900">No participant shops yet</h3>
            <p className="text-sm text-gray-500 mt-2">
              Event participant shops will appear here once participants are added.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
