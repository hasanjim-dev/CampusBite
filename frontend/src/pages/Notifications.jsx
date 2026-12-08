import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BellRing,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  Heart,
  Inbox,
  LoaderCircle,
  MessageCircle,
  MessageSquare,
  MessageSquareWarning,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Utensils,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const NOTIFICATION_META = {
  new_review: {
    title: 'New Shop Review',
    icon: MessageSquare,
    style: 'bg-emerald-500/10 text-emerald-400 ring-emerald-400/20',
    category: 'review',
  },
  review: {
    title: 'Review Update',
    icon: MessageSquare,
    style: 'bg-emerald-500/10 text-emerald-400 ring-emerald-400/20',
    category: 'review',
  },
  reply: {
    title: 'New Reply',
    icon: MessageCircle,
    style: 'bg-sky-500/10 text-sky-400 ring-sky-400/20',
    category: 'reply',
  },
  comment: {
    title: 'New Comment',
    icon: MessageCircle,
    style: 'bg-sky-500/10 text-sky-400 ring-sky-400/20',
    category: 'reply',
  },
  new_event: {
    title: 'Event Update',
    icon: CalendarDays,
    style: 'bg-violet-500/10 text-violet-400 ring-violet-400/20',
    category: 'event',
  },
  event: {
    title: 'Event Update',
    icon: CalendarDays,
    style: 'bg-violet-500/10 text-violet-400 ring-violet-400/20',
    category: 'event',
  },
  announcement: {
    title: 'New Announcement',
    icon: BellRing,
    style: 'bg-amber-500/10 text-amber-400 ring-amber-400/20',
    category: 'announcement',
  },
  complaint_update: {
    title: 'Complaint Status Update',
    icon: ShieldCheck,
    style: 'bg-amber-500/10 text-amber-400 ring-amber-400/20',
    category: 'complaint',
  },
  new_complaint: {
    title: 'New Complaint',
    icon: MessageSquareWarning,
    style: 'bg-rose-500/10 text-rose-400 ring-rose-400/20',
    category: 'complaint',
  },
  menu_change: {
    title: 'Menu Update',
    icon: Utensils,
    style: 'bg-teal-500/10 text-teal-400 ring-teal-400/20',
    category: 'menu',
  },
  reported_post: {
    title: 'Reported Content',
    icon: AlertCircle,
    style: 'bg-rose-500/10 text-rose-400 ring-rose-400/20',
    category: 'other',
  },
  like: {
    title: 'New Like on Your Review',
    icon: Heart,
    style: 'bg-rose-500/10 text-rose-400 ring-rose-400/20',
    category: 'review',
  },
  shop: {
    title: 'Shop Update',
    icon: Store,
    style: 'bg-teal-500/10 text-teal-400 ring-teal-400/20',
    category: 'other',
  },
}

function formatTime(date) {
  if (!date) return ''

  const notificationDate = new Date(date)
  if (Number.isNaN(notificationDate.getTime())) return ''

  return notificationDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getNotificationRoute(item, role) {
  if (!item?.related_type) return null

  const isOwner = role === 'shop_owner'
  const isAdmin = role === 'admin'

  switch (item.related_type) {
    case 'review':
      return isOwner ? '/owner' : '/'
    case 'event':
      return item.related_id ? `/events/${item.related_id}` : '/events'
    case 'shop':
      if (isOwner) return '/owner/shop'
      if (isAdmin) return '/admin/shops'
      return item.related_id ? `/shops/${item.related_id}` : '/shops'
    case 'food':
    case 'food_item':
      return isOwner ? '/owner/menu' : '/shops'
    case 'complaint':
      if (isOwner) return '/owner/complaints'
      if (isAdmin) return '/admin/complaints'
      return '/complaints/my'
    case 'announcement':
      return '/announcements'
    default:
      return null
  }
}

function notifyUnreadCountSync(unreadCount) {
  window.dispatchEvent(
    new CustomEvent('notifications:updated', {
      detail: { unreadCount },
    })
  )
}

export default function Notifications() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const isOwner = user?.role === 'shop_owner'

  const [notifications, setNotifications] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [markingAll, setMarkingAll] = useState(false)

  const loadNotificationsPayload = useCallback(async () => {
    const [notificationsResponse, unreadResponse] = await Promise.all([
      api.get('/notifications', { params: { page: 1, limit: 100 } }),
      api.get('/notifications/unread-count'),
    ])

    const rows = notificationsResponse.data.data || []
    const nextUnread = Number(unreadResponse.data.data?.unread_count || 0)

    const formatted = rows.map((item) => {
      const meta = NOTIFICATION_META[item.type] || {}
      return {
        ...item,
        read: Boolean(item.is_read),
        title: meta.title || 'CampusBite Notification',
        category: meta.category || 'other',
        time: formatTime(item.created_at),
      }
    })

    return { formatted, nextUnread }
  }, [])

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const { formatted, nextUnread } = await loadNotificationsPayload()
      setNotifications(formatted)
      setUnreadCount(nextUnread)
      notifyUnreadCountSync(nextUnread)
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load notifications.'
      )
    } finally {
      setLoading(false)
    }
  }, [loadNotificationsPayload])

  useEffect(() => {
    let active = true

    loadNotificationsPayload()
      .then(({ formatted, nextUnread }) => {
        if (!active) return
        setNotifications(formatted)
        setUnreadCount(nextUnread)
        notifyUnreadCountSync(nextUnread)
      })
      .catch((error) => {
        if (!active) return
        toast.error(
          error.response?.data?.message || 'Failed to load notifications.'
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadNotificationsPayload])

  const markAsRead = async (id) => {
    try {
      setProcessing(`read-${id}`)

      await api.patch(`/notifications/${id}/read`)

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read: true, is_read: 1 } : item
        )
      )

      setUnreadCount((current) => {
        const next = Math.max(0, current - 1)
        notifyUnreadCountSync(next)
        return next
      })

      toast.success('Notification marked as read.')
      return true
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update notification.'
      )
      return false
    } finally {
      setProcessing(null)
    }
  }

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true)

      await api.patch('/notifications/read-all')

      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true, is_read: 1 }))
      )

      setUnreadCount(0)
      notifyUnreadCountSync(0)
      toast.success('All notifications marked as read.')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update notifications.'
      )
    } finally {
      setMarkingAll(false)
    }
  }

  const deleteNotification = async (id) => {
    const target = notifications.find((item) => item.id === id)

    try {
      setProcessing(`delete-${id}`)

      await api.delete(`/notifications/${id}`)

      setNotifications((current) =>
        current.filter((item) => item.id !== id)
      )

      if (target && !target.read) {
        setUnreadCount((current) => {
          const next = Math.max(0, current - 1)
          notifyUnreadCountSync(next)
          return next
        })
      }

      toast.success('Notification deleted.')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to delete notification.'
      )
    } finally {
      setProcessing(null)
    }
  }

  const handleNotificationClick = async (item) => {
    if (!item.read) {
      const success = await markAsRead(item.id)
      if (!success) return
    }

    const route = getNotificationRoute(item, user?.role)
    if (route) navigate(route)
  }

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeTab === 'unread' && item.read) return false
      if (typeFilter !== 'all' && item.category !== typeFilter) return false
      return true
    })
  }, [notifications, activeTab, typeFilter])

  const filterChips = isOwner
    ? [
        { key: 'all', label: 'All Types' },
        { key: 'review', label: 'Shop Reviews' },
        { key: 'event', label: 'Events' },
        { key: 'reply', label: 'Replies' },
      ]
    : [
        { key: 'all', label: 'All Types' },
        { key: 'announcement', label: 'Announcements' },
        { key: 'event', label: 'Events' },
        { key: 'complaint', label: 'Complaints' },
        { key: 'reply', label: 'Replies' },
      ]

  const backTarget = isOwner ? '/owner' : '/'
  const backLabel = isOwner ? 'Back to Dashboard' : 'Back to Reviews'

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12 text-slate-100">
      {/* HERO */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-400/15 bg-gradient-to-br from-[#102b3c] via-[#10243a] to-[#241b43] px-6 py-8 shadow-2xl shadow-black/20 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-cyan-300/10" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-bold tracking-wider text-cyan-200">
              <Sparkles size={13} />
              {isOwner ? 'SHOP OWNER NOTIFICATIONS' : 'CAMPUSBITE UPDATES'}
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Your Notifications
              <span className="text-cyan-400">.</span>
            </h1>

            <p className="mt-2.5 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              {isOwner
                ? 'Track new customer reviews on your shop, event invitations, and replies in real time.'
                : 'Stay connected with everything happening around your campus food community.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4 backdrop-blur-md">
              <div className="rounded-xl border border-cyan-300/15 bg-cyan-400/15 p-2.5 text-cyan-300">
                <BellRing size={22} />
              </div>
              <div>
                <p className="text-2xl font-black tabular-nums text-white">
                  {unreadCount}
                </p>
                <p className="text-xs font-semibold text-slate-300">
                  Unread alerts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchNotifications}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-bold text-slate-100 transition hover:bg-white/[0.12] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* CONTROLS BAR */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111e30]/95 p-4 shadow-lg shadow-black/10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-[#042424] shadow-lg shadow-teal-500/15'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              All
              <span className="ml-2 rounded-full bg-black/15 px-2 py-0.5 text-xs">
                {notifications.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === 'unread'
                  ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/15'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              Unread
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'unread'
                    ? 'bg-white/20'
                    : 'bg-violet-400/10 text-violet-300'
                }`}
              >
                {unreadCount}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || markingAll}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-teal-400/20 bg-teal-500/15 px-4 py-2.5 text-xs font-bold text-teal-300 transition hover:bg-teal-500/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {markingAll ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <CheckCheck size={15} />
            )}
            Mark all as read
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
          <div className="flex flex-wrap gap-2">
            {filterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setTypeFilter(chip.key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  typeFilter === chip.key
                    ? 'border-cyan-400/35 bg-cyan-400/15 text-cyan-200'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/15 hover:text-slate-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {filteredNotifications.length} results
          </span>
        </div>
      </section>

      {/* NOTIFICATION LIST */}
      <section className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#111e30] py-20 shadow-lg">
            <div className="rounded-2xl border border-cyan-400/10 bg-cyan-400/10 p-4 text-cyan-400">
              <LoaderCircle size={32} className="animate-spin" />
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-400">
              Loading your notifications...
            </p>
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((item) => {
            const meta = NOTIFICATION_META[item.type] || {}
            const Icon = meta.icon || Bell
            const color =
              meta.style || 'bg-slate-500/10 text-slate-400 ring-slate-400/20'
            const targetRoute = getNotificationRoute(item, user?.role)

            return (
              <article
                key={item.id}
                className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-200 sm:p-6 ${
                  !item.read
                    ? 'border-cyan-400/20 bg-gradient-to-r from-[#142b3c] to-[#142238] shadow-lg shadow-cyan-950/10'
                    : 'border-white/[0.07] bg-[#111e30]/80 hover:border-cyan-400/15 hover:bg-[#16263b]'
                }`}
              >
                {!item.read && (
                  <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-cyan-400 to-teal-400" />
                )}

                <div className="flex gap-4 sm:gap-5">
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-105 ${color}`}
                    aria-label="Open notification"
                  >
                    <Icon size={21} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => handleNotificationClick(item)}
                          className="flex flex-wrap items-center gap-2 text-left"
                        >
                          <h3 className="text-sm font-extrabold text-slate-100 transition group-hover:text-cyan-300 sm:text-base">
                            {item.title}
                          </h3>

                          {!item.read && (
                            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                              New
                            </span>
                          )}
                        </button>

                        <p className="mt-1.5 text-sm leading-6 text-slate-300">
                          {item.message}
                        </p>
                      </div>

                      <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock size={13} />
                        {item.time}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
                      <div className="flex flex-wrap gap-2">
                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(item.id)}
                            disabled={processing === `read-${item.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/15 bg-teal-400/10 px-3 py-1.5 text-xs font-bold text-teal-300 transition hover:bg-teal-400/20 disabled:opacity-50"
                          >
                            {processing === `read-${item.id}` ? (
                              <LoaderCircle size={13} className="animate-spin" />
                            ) : (
                              <Check size={13} />
                            )}
                            Mark as read
                          </button>
                        )}

                        {targetRoute && (
                          <button
                            type="button"
                            onClick={() => handleNotificationClick(item)}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-300 transition hover:bg-white/[0.06] hover:text-cyan-300"
                          >
                            View details
                            <ArrowUpRight size={13} />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteNotification(item.id)}
                        disabled={processing === `delete-${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                      >
                        {processing === `delete-${item.id}` ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })
        ) : (
          <div className="rounded-3xl border border-white/[0.08] bg-[#111e30]/90 px-5 py-16 text-center shadow-lg">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-400/10 to-violet-500/10 text-cyan-300">
              {activeTab === 'unread' ? (
                <CheckCheck size={30} />
              ) : (
                <Inbox size={30} />
              )}
            </div>

            <h3 className="mt-5 text-xl font-black text-white">
              {activeTab === 'unread'
                ? "You're all caught up!"
                : 'No Notifications Yet'}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              {activeTab === 'unread'
                ? 'You have no unread notifications right now.'
                : isOwner
                  ? 'When students review your shop or your shop joins an event, notifications will appear here.'
                  : "When something happens in your CampusBite community, you'll see it here."}
            </p>

            {(activeTab === 'unread' || typeFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all')
                  setTypeFilter('all')
                }}
                className="mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-bold text-[#042424] shadow-lg shadow-teal-500/15 transition hover:brightness-110"
              >
                Show all notifications
              </button>
            )}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
        <p className="text-xs font-medium text-slate-500">
          {isOwner
            ? 'Keeping you informed about your shop activity.'
            : 'Keeping you connected to your campus community.'}
        </p>

        <button
          type="button"
          onClick={() => navigate(backTarget)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.07] px-4 py-2.5 text-sm font-bold text-slate-400 transition hover:border-cyan-400/20 hover:bg-cyan-400/10 hover:text-cyan-300"
        >
          <ArrowLeft size={16} />
          {backLabel}
        </button>
      </div>
    </div>
  )
}
