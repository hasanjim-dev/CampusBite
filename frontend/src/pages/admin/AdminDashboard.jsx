import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  MessageSquareWarning,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  UserCheck,
  Users,
} from 'lucide-react'

import api from '../../api/axios'
import { getImageUrl } from '../../utils/imageUrl'
import {
  formatEventDate,
  formatEventTime,
  getEventStatus,
} from '../../components/events/eventUtils'

const COMPLAINT_STATUS_META = {
  pending: {
    label: 'Pending',
    badge: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  under_review: {
    label: 'Under Review',
    badge: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
    dot: 'bg-sky-400',
  },
  verified: {
    label: 'Verified',
    badge: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
    dot: 'bg-cyan-400',
  },
  resolved: {
    label: 'Resolved',
    badge: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  rejected: {
    label: 'Rejected',
    badge: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
    dot: 'bg-rose-400',
  },
}

const USER_STATUS_META = {
  active: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  restricted: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  deactivated: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
}

function formatRelativeTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const diffMs = Math.max(0, Date.now() - date.getTime())
  const mins = Math.floor(diffMs / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)

  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function formatRole(role) {
  if (role === 'shop_owner') return 'Shop Owner'
  if (role === 'admin') return 'Admin'
  return 'Student'
}

function getInitials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function KpiCard({ to, label, value, subtitle, icon: Icon, tone, loading, badge }) {
  return (
    <Link
      to={to}
      className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111d30] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-teal-400/30 hover:bg-[#142338]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] ${tone}`}>
          <Icon size={20} />
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-teal-300">
          Open
          <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          {badge && (
            <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              {badge}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-3xl font-black tracking-tight text-white">
          {loading ? (
            <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-white/10" />
          ) : (
            Number(value || 0).toLocaleString()
          )}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {loading ? 'Loading metrics...' : subtitle}
        </p>
      </div>
    </Link>
  )
}

function BreakdownRow({ label, count, total, barColor }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-300">{label}</span>
        <span className="font-bold text-slate-200">
          {count.toLocaleString()}{' '}
          <span className="font-medium text-slate-500">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [data, setData] = useState({
    totalUsers: 0,
    users: [],
    totalShops: 0,
    shops: [],
    totalComplaints: 0,
    complaints: [],
    events: [],
    totalReviews: 0,
    reviews: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadDashboardPayload = useCallback(async () => {
    const results = await Promise.allSettled([
      api.get('/admin/users', { params: { page: 1, limit: 100 } }),
      api.get('/admin/shops'),
      api.get('/complaints/admin', { params: { page: 1 } }),
      api.get('/events'),
      api.get('/reviews', { params: { page: 1, limit: 5 } }),
    ])

    const [usersRes, shopsRes, complaintsRes, eventsRes, reviewsRes] = results

    const failedCount = results.filter((r) => r.status === 'rejected').length
    if (failedCount === results.length) {
      const firstError = results[0].reason
      throw new Error(
        firstError?.response?.data?.message ||
          firstError?.message ||
          'Could not load dashboard data.'
      )
    }

    const usersPayload = usersRes.status === 'fulfilled' ? usersRes.value.data : {}
    const shopsPayload = shopsRes.status === 'fulfilled' ? shopsRes.value.data : {}
    const complaintsPayload =
      complaintsRes.status === 'fulfilled' ? complaintsRes.value.data : {}
    const eventsPayload = eventsRes.status === 'fulfilled' ? eventsRes.value.data : {}
    const reviewsPayload = reviewsRes.status === 'fulfilled' ? reviewsRes.value.data : {}

    const loadedUsers = usersPayload.users || []
    const loadedShops = shopsPayload.shops || []

    return {
      partialError:
        failedCount > 0
          ? 'Some dashboard metrics could not be loaded. Showing available data.'
          : '',
      data: {
        totalUsers: Number(usersPayload.pagination?.totalUsers ?? loadedUsers.length),
        users: loadedUsers,
        totalShops: Number(shopsPayload.total ?? loadedShops.length),
        shops: loadedShops,
        totalComplaints: Number(
          complaintsPayload.pagination?.total ?? (complaintsPayload.complaints || []).length
        ),
        complaints: complaintsPayload.complaints || [],
        events: eventsPayload.data || [],
        totalReviews: Number(
          reviewsPayload.pagination?.total ?? (reviewsPayload.reviews || []).length
        ),
        reviews: reviewsPayload.reviews || [],
      },
    }
  }, [])

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await loadDashboardPayload()
      setError(result.partialError)
      setData(result.data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Could not load dashboard data.')
    } finally {
      setLoading(false)
    }
  }, [loadDashboardPayload])

  useEffect(() => {
    let active = true

    loadDashboardPayload()
      .then((result) => {
        if (!active) return
        setError(result.partialError)
        setData(result.data)
        setLastUpdated(new Date())
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Could not load dashboard data.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadDashboardPayload])

  const metrics = useMemo(() => {
    const activeUsers = data.users.filter((u) => u.status === 'active').length
    const restrictedUsers = data.users.filter((u) => u.status === 'restricted').length
    const deactivatedUsers = data.users.filter((u) => u.status === 'deactivated').length

    const studentCount = data.users.filter((u) => u.role === 'student').length
    const ownerCount = data.users.filter((u) => u.role === 'shop_owner').length
    const adminCount = data.users.filter((u) => u.role === 'admin').length

    const activeShops = data.shops.filter((s) => Number(s.is_active ?? 1) === 1).length
    const inactiveShops = Math.max(0, data.shops.length - activeShops)

    const pendingComplaints = data.complaints.filter(
      (c) => c.status === 'pending' || c.status === 'under_review'
    ).length

    const upcomingEvents = data.events.filter((event) => !getEventStatus(event).isPast)
    const liveEvents = upcomingEvents.filter(
      (event) => getEventStatus(event).key === 'live'
    ).length

    return {
      activeUsers,
      flaggedUsers: restrictedUsers + deactivatedUsers,
      studentCount,
      ownerCount,
      adminCount,
      activeShops,
      inactiveShops,
      pendingComplaints,
      upcomingEvents,
      liveEvents,
    }
  }, [data])

  const quickActions = [
    {
      to: '/admin/users',
      title: 'Manage Users',
      description: 'Search accounts, verify roles, or update access status.',
      icon: Users,
      tone: 'bg-sky-400/10 text-sky-300 border-sky-400/20',
    },
    {
      to: '/admin/shops',
      title: 'Manage Shops',
      description: 'Inspect shop details and activate or pause listings.',
      icon: Store,
      tone: 'bg-teal-400/10 text-teal-300 border-teal-400/20',
    },
    {
      to: '/admin/complaints',
      title: 'Review Complaints',
      description: 'Verify student reports, add notes, and resolve issues.',
      icon: MessageSquareWarning,
      tone: 'bg-amber-400/10 text-amber-300 border-amber-400/20',
      badge:
        metrics.pendingComplaints > 0
          ? `${metrics.pendingComplaints} open`
          : null,
    },
    {
      to: '/events',
      title: 'Campus Events',
      description: 'Create food events and assign participating stalls.',
      icon: CalendarDays,
      tone: 'bg-violet-400/10 text-violet-300 border-violet-400/20',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 text-slate-100">
      {/* Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#111d30] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-300">
            <ShieldCheck size={13} />
            Admin Workspace
          </div>

          <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Platform Overview
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor users, food shops, student complaints, and upcoming events at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0c1727] px-3.5 py-2.5 text-xs font-medium text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                loading ? 'bg-amber-400 animate-pulse' : error ? 'bg-rose-400' : 'bg-emerald-400'
              }`}
            />
            {loading
              ? 'Syncing...'
              : lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}`
                : 'Ready'}
          </div>

          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-2.5 text-sm font-bold text-[#052424] shadow-lg shadow-teal-500/15 transition hover:brightness-110 disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-400/25 bg-rose-400/10 p-4 text-sm text-rose-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="w-fit rounded-lg border border-rose-300/20 bg-rose-400/10 px-3 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-400/20"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Primary KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          to="/admin/users"
          label="Total Users"
          value={data.totalUsers}
          subtitle={`${metrics.activeUsers} active · ${metrics.flaggedUsers} restricted/inactive`}
          icon={Users}
          tone="bg-sky-400/10 text-sky-300"
          loading={loading}
        />

        <KpiCard
          to="/admin/shops"
          label="Food Shops"
          value={data.totalShops}
          subtitle={`${metrics.activeShops} active · ${metrics.inactiveShops} inactive`}
          icon={Store}
          tone="bg-teal-400/10 text-teal-300"
          loading={loading}
        />

        <KpiCard
          to="/admin/complaints"
          label="Complaints"
          value={data.totalComplaints}
          subtitle={
            metrics.pendingComplaints > 0
              ? `${metrics.pendingComplaints} in recent queue need review`
              : 'No pending items in recent queue'
          }
          badge={
            !loading && metrics.pendingComplaints > 0
              ? `${metrics.pendingComplaints} pending`
              : null
          }
          icon={MessageSquareWarning}
          tone="bg-amber-400/10 text-amber-300"
          loading={loading}
        />

        <KpiCard
          to="/events"
          label="Upcoming Events"
          value={metrics.upcomingEvents.length}
          subtitle={
            metrics.liveEvents > 0
              ? `${metrics.liveEvents} live now · ${data.events.length} total`
              : `${data.events.length} total campus events`
          }
          icon={CalendarDays}
          tone="bg-violet-400/10 text-violet-300"
          loading={loading}
        />
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Quick Actions
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-[#111d30]/90 p-4 transition hover:border-teal-400/25 hover:bg-[#15243b]"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${action.tone}`}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white transition group-hover:text-teal-300">
                      {action.title}
                    </p>
                    {action.badge ? (
                      <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {action.badge}
                      </span>
                    ) : (
                      <ArrowRight
                        size={14}
                        className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-teal-300"
                      />
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {action.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Main Operational Section */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Complaints Queue */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111d30] lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-4">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Recent Complaints
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Latest student reports submitted for review
              </p>
            </div>

            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-teal-300 transition hover:border-teal-400/30 hover:bg-teal-400/10"
            >
              Manage all
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-white/[0.06]">
            {loading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-xl bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : data.complaints.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  <ShieldCheck size={22} />
                </div>
                <p className="mt-3 text-sm font-bold text-white">
                  No complaints to review
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Submitted student complaints will appear here.
                </p>
              </div>
            ) : (
              data.complaints.slice(0, 5).map((complaint) => {
                const statusMeta =
                  COMPLAINT_STATUS_META[complaint.status] ||
                  COMPLAINT_STATUS_META.pending

                return (
                  <Link
                    key={complaint.id}
                    to="/admin/complaints"
                    className="flex flex-col gap-3 px-6 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {complaint.shop_name}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                          {complaint.category_name}
                        </span>
                        {Number(complaint.is_anonymous) === 1 && (
                          <span className="rounded-md border border-violet-400/20 bg-violet-400/10 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                            Anonymous
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate text-xs text-slate-400">
                        {complaint.description}
                      </p>

                      <p className="mt-1.5 text-[11px] text-slate-500">
                        By {complaint.complainant_name || 'Student'} ·{' '}
                        {formatRelativeTime(complaint.created_at)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusMeta.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        {/* Right Column: Platform Breakdown + Upcoming Events */}
        <div className="space-y-6 lg:col-span-5">
          {/* Platform Breakdown */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111d30] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Platform Breakdown
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  User roles and shop availability
                  {data.totalUsers > 100 ? ' (first 100 users)' : ''}
                </p>
              </div>
              <Activity size={18} className="text-teal-400" />
            </div>

            <div className="mt-5 space-y-4">
              <BreakdownRow
                label="Students"
                count={metrics.studentCount}
                total={data.users.length}
                barColor="bg-sky-400"
              />
              <BreakdownRow
                label="Shop Owners"
                count={metrics.ownerCount}
                total={data.users.length}
                barColor="bg-teal-400"
              />
              <BreakdownRow
                label="Admins"
                count={metrics.adminCount}
                total={data.users.length}
                barColor="bg-violet-400"
              />

              <div className="border-t border-white/[0.07] pt-4">
                <BreakdownRow
                  label="Active Shops"
                  count={metrics.activeShops}
                  total={data.shops.length}
                  barColor="bg-emerald-400"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0c1727] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <MessageSquare size={16} className="text-cyan-300" />
                <span className="text-xs font-semibold text-slate-300">
                  Published Community Reviews
                </span>
              </div>
              <Link
                to="/"
                className="text-sm font-black text-white transition hover:text-teal-300"
              >
                {loading ? '—' : data.totalReviews.toLocaleString()}
              </Link>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111d30]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Upcoming Events
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Active and scheduled campus food events
                </p>
              </div>

              <Link
                to="/events"
                className="text-xs font-bold text-teal-300 transition hover:text-teal-200"
              >
                View all
              </Link>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {loading ? (
                <div className="space-y-3 p-5">
                  {[1, 2].map((item) => (
                    <div
                      key={item}
                      className="h-14 animate-pulse rounded-xl bg-white/[0.04]"
                    />
                  ))}
                </div>
              ) : metrics.upcomingEvents.length === 0 ? (
                <div className="px-6 py-8 text-center">
                  <p className="text-sm font-semibold text-slate-300">
                    No upcoming events scheduled
                  </p>
                  <Link
                    to="/events"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-teal-300 hover:underline"
                  >
                    Schedule an event
                    <ArrowRight size={12} />
                  </Link>
                </div>
              ) : (
                metrics.upcomingEvents.slice(0, 3).map((event) => {
                  const status = getEventStatus(event)
                  return (
                    <Link
                      key={event.id}
                      to={`/events/${event.id}`}
                      className="flex items-center justify-between gap-3 px-6 py-3.5 transition hover:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">
                          {event.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} className="text-teal-400" />
                            {formatEventDate(event.event_date, 'short')} ·{' '}
                            {formatEventTime(event.start_time)}
                          </span>
                          {event.location && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin size={12} className="text-slate-500" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                          status.key === 'live'
                            ? 'border-emerald-400/25 bg-emerald-400/15 text-emerald-300'
                            : 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300'
                        }`}
                      >
                        {status.label}
                      </span>
                    </Link>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Users & Recent Reviews */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Users */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111d30]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Newest Users
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Most recently registered accounts
              </p>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 transition hover:text-teal-200"
            >
              All users
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded-xl bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : data.users.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-slate-400">
                No users found.
              </p>
            ) : (
              data.users.slice(0, 4).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3 px-6 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {member.avatar_url ? (
                      <img
                        src={getImageUrl(member.avatar_url)}
                        alt={member.name}
                        className="h-9 w-9 shrink-0 rounded-xl border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xs font-black text-cyan-300">
                        {getInitials(member.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-100">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 sm:inline-block">
                      {formatRole(member.role)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize ${
                        USER_STATUS_META[member.status] ||
                        'border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      <UserCheck size={11} />
                      {member.status || 'active'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111d30]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Latest Reviews
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Recent student food ratings across campus
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 transition hover:text-teal-200"
            >
              Review feed
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded-xl bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : data.reviews.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-slate-400">
                No reviews published yet.
              </p>
            ) : (
              data.reviews.slice(0, 4).map((review) => (
                <div
                  key={review.id}
                  className="flex items-start justify-between gap-3 px-6 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-100">
                        {review.food_item_name || 'Food item'}
                      </span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="truncate text-xs font-semibold text-teal-300">
                        {review.shop_name}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {review.body}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      {review.reviewer_name || 'Anonymous'} ·{' '}
                      {formatRelativeTime(review.created_at)}
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    {Number(review.rating || 0).toFixed(1)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
