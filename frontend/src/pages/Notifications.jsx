
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Heart,
  MessageCircle,
  Store,
  CalendarDays,
  CheckCheck,
  Trash2,
  ArrowLeft,
  Clock,
  LoaderCircle,
  MessageSquare,
  Sparkles,
  BellRing,
  Inbox,
  ArrowUpRight,
  Check,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'

const notificationIcons = {
  like: Heart,
  comment: MessageCircle,
  shop: Store,
  event: CalendarDays,
  review: MessageSquare,
  announcement: BellRing,
}

const notificationStyles = {
  like: 'bg-rose-500/10 text-rose-400 ring-rose-400/20',
  comment: 'bg-sky-500/10 text-sky-400 ring-sky-400/20',
  shop: 'bg-teal-500/10 text-teal-400 ring-teal-400/20',
  event: 'bg-violet-500/10 text-violet-400 ring-violet-400/20',
  review: 'bg-emerald-500/10 text-emerald-400 ring-emerald-400/20',
  announcement: 'bg-amber-500/10 text-amber-400 ring-amber-400/20',
}

function formatTime(date) {
  if (!date) return ''

  const notificationDate = new Date(date)

  if (Number.isNaN(notificationDate.getTime())) return ''

  return notificationDate.toLocaleString('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function Notifications() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [markingAll, setMarkingAll] = useState(false)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const getNotificationTitle = (type) => {
    const titles = {
      like: 'New Like on Your Review',
      comment: 'New Comment',
      shop: 'Shop Update',
      event: 'Event Update',
      review: 'Review Update',
      announcement: 'New Announcement',
    }

    return titles[type] || 'CampusBite Notification'
  }

  const fetchNotifications = async () => {
    try {
      setLoading(true)

      const [notificationsResponse, unreadResponse] = await Promise.all([
        api.get('/notifications?page=1&limit=100'),
        api.get('/notifications/unread-count'),
      ])

      const data = notificationsResponse.data.data || []

      setNotifications(
        data.map((item) => ({
          ...item,
          read: Boolean(item.is_read),
          title: getNotificationTitle(item.type),
          time: formatTime(item.created_at),
        }))
      )

      setUnreadCount(Number(unreadResponse.data.data?.unread_count || 0))
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load notifications.'
      )
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      setProcessing(`read-${id}`)

      await api.patch(`/notifications/${id}/read`)

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read: true } : item
        )
      )

      setUnreadCount((current) => Math.max(0, current - 1))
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
        current.map((item) => ({ ...item, read: true }))
      )

      setUnreadCount(0)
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
    const item = notifications.find(
      (notification) => notification.id === id
    )

    try {
      setProcessing(`delete-${id}`)

      await api.delete(`/notifications/${id}`)

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      )

      if (item && !item.read) {
        setUnreadCount((current) => Math.max(0, current - 1))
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

  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === 'unread') return !item.read
    return true
  })

  const handleNotificationClick = async (item) => {
    if (!item.read) {
      const success = await markAsRead(item.id)
      if (!success) return
    }

    if (item.related_type && item.related_id) {
      const routes = {
        shop: `/shops/${item.related_id}`,
        food: '/shops',
        food_item: '/shops',
        review: '/reviews',
        event: `/events/${item.related_id}`,
        announcement: '/announcements',
      }

      const route = routes[item.related_type]

      if (route) navigate(route)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-12 text-slate-100">

      {/* HERO */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-400/15 bg-gradient-to-br from-[#102b3c] via-[#10243a] to-[#241b43] px-6 py-9 shadow-2xl shadow-black/20 sm:px-10 sm:py-11">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-cyan-300/10" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 top-10 h-52 w-52 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-bold tracking-wider text-cyan-200 backdrop-blur-sm">
              <Sparkles size={14} />
              CAMPUSBITE UPDATES
            </span>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Your Notifications
              <span className="text-cyan-400">.</span>
            </h1>

            <p className="mt-3 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
              Stay connected with everything happening around your campus food community.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-md sm:self-auto">
            <div className="rounded-xl border border-cyan-300/10 bg-cyan-400/15 p-3 text-cyan-300">
              <BellRing size={27} />
            </div>
            <div>
              <p className="text-3xl font-black tabular-nums text-white">
                {unreadCount}
              </p>
              <p className="text-xs font-semibold text-slate-300">
                Unread messages
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap gap-5 border-t border-white/10 pt-5 text-xs font-medium text-slate-300">
          <span className="flex items-center gap-2">
            <CheckCheck size={15} className="text-teal-300" />
            Stay informed
          </span>
          <span className="flex items-center gap-2">
            <MessageCircle size={15} className="text-cyan-300" />
            Community updates
          </span>
          <span className="flex items-center gap-2">
            <Bell size={15} className="text-violet-300" />
            Important alerts
          </span>
        </div>
      </section>

      {/* SECTION HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal-400" />
            Your Activity
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
            Recent Updates
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            All your important updates in one place.
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || markingAll}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-400/20 bg-teal-500/15 px-5 py-3 text-sm font-bold text-teal-300 transition hover:-translate-y-0.5 hover:bg-teal-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {markingAll ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <CheckCheck size={17} />
          )}
          Mark all as read
        </button>
      </section>

      {/* TABS */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111e30]/90 p-2 shadow-lg shadow-black/10 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
              activeTab === 'all'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-teal-500/15'
                : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            All Notifications
            <span className="ml-2 rounded-full bg-black/15 px-2 py-0.5 text-xs">
              {notifications.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('unread')}
            className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
              activeTab === 'unread'
                ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/15'
                : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            Unread
            <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
              activeTab === 'unread'
                ? 'bg-white/20'
                : 'bg-violet-400/10 text-violet-300'
            }`}>
              {unreadCount}
            </span>
          </button>
        </div>

        <span className="px-3 text-xs font-semibold text-slate-500">
          {filteredNotifications.length} results
        </span>
      </section>

      {/* NOTIFICATION LIST */}
      <section className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#111e30] py-20 shadow-lg">
            <div className="rounded-2xl border border-cyan-400/10 bg-cyan-400/10 p-4 text-cyan-400">
              <LoaderCircle size={34} className="animate-spin" />
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-400">
              Loading your notifications...
            </p>
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((item) => {
            const Icon = notificationIcons[item.type] || Bell
            const color =
              notificationStyles[item.type] ||
              'bg-slate-500/10 text-slate-400 ring-slate-400/20'

            return (
              <article
                key={item.id}
                className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 sm:p-6 ${
                  !item.read
                    ? 'border-cyan-400/20 bg-gradient-to-r from-[#142b3c] to-[#142238] shadow-lg shadow-cyan-950/10'
                    : 'border-white/[0.07] bg-[#111e30]/80 hover:border-cyan-400/15 hover:bg-[#16263b] hover:shadow-xl hover:shadow-black/10'
                }`}
              >
                {!item.read && (
                  <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-cyan-400 to-teal-400" />
                )}

                <div className="flex gap-4 sm:gap-5">
                  <button
                    onClick={() => handleNotificationClick(item)}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-105 sm:h-14 sm:w-14 ${color}`}
                    aria-label="Open notification"
                  >
                    <Icon size={23} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <button
                          onClick={() => handleNotificationClick(item)}
                          className="flex flex-wrap items-center gap-2 text-left"
                        >
                          <h3 className="text-sm font-extrabold text-slate-100 transition group-hover:text-cyan-300 sm:text-base">
                            {item.title}
                          </h3>

                          {!item.read && (
                            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                              New
                            </span>
                          )}
                        </button>

                        <p className="mt-2 text-sm leading-7 text-slate-400">
                          {item.message}
                        </p>
                      </div>

                      <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock size={13} />
                        {item.time}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
                      <div className="flex flex-wrap gap-3">
                        {!item.read && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            disabled={processing === `read-${item.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/15 bg-teal-400/10 px-3 py-2 text-xs font-bold text-teal-300 transition hover:bg-teal-400/20 disabled:opacity-50"
                          >
                            {processing === `read-${item.id}` ? (
                              <LoaderCircle size={13} className="animate-spin" />
                            ) : (
                              <Check size={13} />
                            )}
                            Mark as read
                          </button>
                        )}

                        {item.related_type && item.related_id && (
                          <button
                            onClick={() => handleNotificationClick(item)}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-slate-400 transition hover:bg-white/[0.06] hover:text-cyan-300"
                          >
                            View details
                            <ArrowUpRight size={13} />
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => deleteNotification(item.id)}
                        disabled={processing === `delete-${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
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
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-500/10 text-cyan-300">
              {activeTab === 'unread' ? (
                <CheckCheck size={38} />
              ) : (
                <Inbox size={38} />
              )}
            </div>

            <h3 className="mt-5 text-xl font-black text-white">
              {activeTab === 'unread'
                ? "You're all caught up!"
                : 'No Notifications Yet'}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-slate-400">
              {activeTab === 'unread'
                ? 'You have no unread notifications. Enjoy exploring your campus food community.'
                : "When something happens in your CampusBite community, you'll see it here."}
            </p>

            {activeTab === 'unread' && (
              <button
                onClick={() => setActiveTab('all')}
                className="mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/15 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                View all notifications
              </button>
            )}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
        <p className="text-xs font-medium text-slate-500">
          Keeping you connected to your campus community.
        </p>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.07] px-4 py-2.5 text-sm font-bold text-slate-400 transition hover:border-cyan-400/20 hover:bg-cyan-400/10 hover:text-cyan-300"
        >
          <ArrowLeft size={17} />
          Back to Reviews
        </button>
      </div>
    </div>
  )
}
