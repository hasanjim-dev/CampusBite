
import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Users,
  Store,
  MessageSquare,
  CalendarDays,
  TrendingUp,
  Clock,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react'

import BackButton from '../../components/common/BackButton'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: null,
    shops: null,
    reviews: null,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Admin authentication token not found.')
      }

      const [usersResponse, shopsResponse, reviewsResponse] = await Promise.all([
        axios.get(`${API_URL}/admin/users?page=1&limit=1`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        axios.get(`${API_URL}/shops`),
        axios.get(`${API_URL}/reviews?page=1&limit=1`),
      ])

      setStats({
        users: usersResponse.data.pagination?.totalUsers ?? 0,
        shops: shopsResponse.data.total ?? shopsResponse.data.shops?.length ?? 0,
        reviews: reviewsResponse.data.pagination?.total ?? 0,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const cards = [
    {
      label: 'Total Users',
      value: stats.users,
      description: 'Registered platform members',
      icon: Users,
      bg: 'bg-sky-400/10',
      color: 'text-sky-400',
      glow: 'from-sky-500/10',
    },
    {
      label: 'Registered Shops',
      value: stats.shops,
      description: 'Food shops on CampusBite',
      icon: Store,
      bg: 'bg-orange-400/10',
      color: 'text-orange-400',
      glow: 'from-orange-500/10',
    },
    {
      label: 'Total Reviews',
      value: stats.reviews,
      description: 'Community feedback received',
      icon: MessageSquare,
      bg: 'bg-emerald-400/10',
      color: 'text-emerald-400',
      glow: 'from-emerald-500/10',
    },
    {
      label: 'Active Events',
      value: '—',
      description: 'Event statistics unavailable',
      icon: CalendarDays,
      bg: 'bg-violet-400/10',
      color: 'text-violet-400',
      glow: 'from-violet-500/10',
      unavailable: true,
    },
  ]

  const monitoring = [
    { label: 'User Management API', connected: true, detail: 'User records accessible' },
    { label: 'Shop Management API', connected: true, detail: 'Shop directory accessible' },
    { label: 'Review Statistics API', connected: false, detail: 'Statistics integration pending' },
    { label: 'Event Statistics API', connected: false, detail: 'Statistics integration pending' },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-12 text-slate-100">
      <BackButton fallback="/" />

      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] border border-cyan-400/10 bg-gradient-to-br from-[#102b3c] via-[#10243a] to-[#241b43] shadow-2xl shadow-black/20">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-7 p-7 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-3.5 py-2 text-xs font-bold tracking-[0.16em] text-cyan-200">
              <ShieldCheck size={15} />
              ADMINISTRATION CENTER
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Dashboard <span className="text-cyan-400">Overview.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Manage your CampusBite community, monitor platform activity and
              keep everything running smoothly from one place.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Admin workspace
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2">
                <Activity size={14} className="text-cyan-300" />
                Platform insights
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-500/15 transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
              Refresh Dashboard
            </button>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 backdrop-blur">
              <p className="text-xs text-slate-400">Dashboard status</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
                <span className={`h-2 w-2 rounded-full ${loading ? 'bg-amber-400' : error ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                {loading ? 'Updating data...' : error ? 'Needs attention' : 'Ready to monitor'}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/[0.08] bg-white/[0.03] px-7 py-3.5 text-xs text-slate-400 sm:px-9">
          <span className="flex items-center gap-2">
            <Sparkles size={14} className="text-cyan-300" />
            CampusBite Admin Portal
          </span>
          <span>Platform overview</span>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-rose-300">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Unable to load dashboard data</p>
            <p className="mt-1 text-sm text-rose-200/80">{error}</p>
          </div>
        </div>
      )}

      {/* STATISTICS */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-cyan-400">
              PLATFORM STATISTICS
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white">
              At a glance
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Key numbers from your CampusBite platform.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-[#111e30] px-3 py-2 text-xs font-semibold text-slate-400">
            <Clock size={14} className="text-teal-400" />
            Live API data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.label}
                className="group relative overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#111e30] p-6 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:shadow-xl"
              >
                <div className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${card.glow} to-transparent blur-2xl transition group-hover:scale-125`} />

                <div className="relative flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.bg} ${card.color}`}>
                    <Icon size={23} />
                  </div>

                  {card.unavailable ? (
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-bold text-slate-500">
                      NOT CONNECTED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300">
                      <TrendingUp size={12} />
                      LIVE
                    </span>
                  )}
                </div>

                <div className="relative mt-7">
                  <p className="text-sm font-semibold text-slate-400">
                    {card.label}
                  </p>

                  <h3 className="mt-2 text-4xl font-black tracking-tight text-white">
                    {loading && !card.unavailable ? (
                      <span className="inline-block h-10 w-20 animate-pulse rounded-lg bg-white/[0.07]" />
                    ) : (
                      card.value
                    )}
                  </h3>

                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    {card.description}
                  </p>
                </div>

                <div className={`absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-gradient-to-r ${card.glow} to-transparent transition-transform duration-300 group-hover:scale-x-100`} />
              </div>
            )
          })}
        </div>
      </section>

      {/* MONITORING AND ADMIN INFO */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-[26px] border border-white/[0.08] bg-[#111e30] p-6 shadow-lg shadow-black/10 lg:col-span-3 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                <Activity size={22} />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">
                  Platform Monitoring
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Service integration overview
                </p>
              </div>
            </div>

            <span className="rounded-full border border-cyan-400/15 bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-300">
              {monitoring.filter((item) => item.connected).length}/4 APIs
            </span>
          </div>

          <div className="mt-7 space-y-1">
            {monitoring.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-3 rounded-2xl px-3 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.connected ? 'bg-emerald-400/10 text-emerald-400' : 'bg-white/[0.05] text-slate-500'}`}>
                    {item.connected ? <CheckCircle2 size={19} /> : <XCircle size={19} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-200">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <span className={`w-fit rounded-full border px-3 py-1.5 text-xs font-bold ${item.connected ? 'border-emerald-400/15 bg-emerald-400/10 text-emerald-300' : 'border-white/[0.07] bg-white/[0.04] text-slate-500'}`}>
                  {item.connected ? 'Available' : 'Not connected'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[26px] border border-violet-400/10 bg-gradient-to-br from-[#192b43] via-[#19243c] to-[#282044] p-7 shadow-lg shadow-black/15 lg:col-span-2">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border-[25px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-violet-500/10 blur-2xl" />

          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-400/10 text-violet-300">
              <ShieldCheck size={24} />
            </div>

            <p className="mt-7 text-xs font-bold tracking-[0.18em] text-violet-300">
              ADMIN CONTROL
            </p>

            <h2 className="mt-2 text-2xl font-black leading-tight text-white">
              Keep your campus food community thriving.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-300">
              Stay informed about users, shops and reviews. Use the management
              tools to keep your platform organized and reliable.
            </p>

            <div className="mt-7 flex items-center gap-2 border-t border-white/10 pt-5 text-sm font-bold text-violet-200">
              <span>CampusBite Administration</span>
              <ArrowUpRight size={17} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <div className="flex flex-col gap-2 rounded-2xl border border-white/[0.07] bg-[#111e30]/70 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-emerald-400" />
          Secure administrator workspace
        </span>
        <span>Some statistics are not yet connected to the backend.</span>
      </div>
    </div>
  )
}
