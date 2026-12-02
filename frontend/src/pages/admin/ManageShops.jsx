
import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  Search,
  Store,
  MapPin,
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Power,
  X,
  Building2,
  Sparkles,
  SlidersHorizontal,
  ShieldCheck,
} from 'lucide-react'

import BackButton from '../../components/common/BackButton'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE_URL = API_URL.replace(/\/api\/?$/, '')

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl
  }

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
}

export default function ManageShops() {
  const [shops, setShops] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedShop, setSelectedShop] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')

  const fetchShops = async () => {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      const response = await axios.get(`${API_URL}/admin/shops`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setShops(response.data.shops || [])
    } catch (err) {
      const message = err.response?.data?.message || 'Could not load shops.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShops()
  }, [])

  const updateShopStatus = async (shop) => {
    const isActive = Number(shop.is_active ?? 1) === 1
    const action = isActive ? 'deactivate' : 'activate'

    if (!window.confirm(`Are you sure you want to ${action} ${shop.name}?`)) {
      return
    }

    setUpdatingId(shop.id)

    try {
      const token = localStorage.getItem('token')

      const response = await axios.patch(
        `${API_URL}/admin/shops/${shop.id}/${action}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      toast.success(response.data.message || `Shop ${action}d successfully.`)
      await fetchShops()

      if (selectedShop?.id === shop.id) {
        setSelectedShop(null)
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || `Could not ${action} shop.`
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const searchText = [
        shop.name,
        shop.location,
        shop.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchText.includes(search.toLowerCase())
      const isActive = Number(shop.is_active ?? 1) === 1

      const matchesStatus =
        filter === 'All' ||
        (filter === 'Active' && isActive) ||
        (filter === 'Inactive' && !isActive)

      return matchesSearch && matchesStatus
    })
  }, [shops, search, filter])

  const activeCount = shops.filter(
    (shop) => Number(shop.is_active ?? 1) === 1
  ).length

  const inactiveCount = shops.length - activeCount

  const stats = [
    {
      label: 'Total Shops',
      value: shops.length,
      icon: Store,
      color: 'text-cyan-300',
      bg: 'bg-cyan-400/10',
      border: 'border-cyan-400/15',
      description: 'Registered on CampusBite',
    },
    {
      label: 'Active Shops',
      value: activeCount,
      icon: CheckCircle,
      color: 'text-emerald-300',
      bg: 'bg-emerald-400/10',
      border: 'border-emerald-400/15',
      description: 'Currently available',
    },
    {
      label: 'Inactive Shops',
      value: inactiveCount,
      icon: XCircle,
      color: 'text-rose-300',
      bg: 'bg-rose-400/10',
      border: 'border-rose-400/15',
      description: 'Currently deactivated',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      <BackButton fallback="/admin" />

      <section className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-br from-[#17283d] via-[#101d30] to-[#102b32] px-6 py-8 text-white shadow-2xl shadow-black/20 sm:px-9 sm:py-10">
        <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />
        <div className="absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-bold tracking-[0.18em] text-teal-300">
              <Sparkles size={14} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Manage Shops
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              Monitor registered food shops, review their information and
              manage their availability across CampusBite.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <p className="text-xs text-slate-400">Total registered</p>
              <p className="mt-1 text-2xl font-black">{shops.length}</p>
            </div>

            <button
              type="button"
              onClick={fetchShops}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/15 px-5 py-3 text-sm font-bold text-teal-200 transition hover:-translate-y-0.5 hover:bg-teal-400/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
          <div>
            <p className="text-xs text-slate-400">All shops</p>
            <p className="mt-1 text-xl font-bold">{shops.length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active</p>
            <p className="mt-1 text-xl font-bold text-emerald-300">
              {activeCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Inactive</p>
            <p className="mt-1 text-xl font-bold text-rose-300">
              {inactiveCount}
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-rose-300">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">Unable to load shops</p>
            <p className="mt-1 text-sm text-rose-200/80">{error}</p>
          </div>
          <button
            type="button"
            onClick={fetchShops}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-bold transition hover:bg-rose-400/10"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className={`group relative overflow-hidden rounded-2xl border ${stat.border} bg-[#111c2e] p-5 shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-white/15`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-400">
                    {stat.label}
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-100">
                    {stat.value}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>

                <div className={`rounded-2xl border border-white/[0.06] p-3 ${stat.bg} ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          )
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111c2e] shadow-xl shadow-black/10">
        <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-100">
              <SlidersHorizontal size={19} className="text-teal-400" />
              Shop Directory
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Search and filter all registered shops.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-72">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search shop or location..."
                className="w-full rounded-xl border border-white/10 bg-[#0c1727] py-3 pl-10 pr-4 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400/50 focus:ring-4 focus:ring-teal-400/10"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0c1727] px-4 py-3 text-sm font-semibold text-slate-300 outline-none transition focus:border-teal-400/50 focus:ring-4 focus:ring-teal-400/10"
            >
              <option value="All">All Shops</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#0d1727] px-5 py-3 sm:px-6">
          <p className="text-xs font-medium text-slate-400">
            Showing{' '}
            <span className="font-bold text-slate-200">
              {filteredShops.length}
            </span>{' '}
            of{' '}
            <span className="font-bold text-slate-200">{shops.length}</span>{' '}
            shops
          </p>

          {(search || filter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setFilter('All')
              }}
              className="text-xs font-bold text-teal-300 transition hover:text-teal-200"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-white/[0.08] bg-[#111c2e] p-5"
            >
              <div className="flex justify-between">
                <div className="h-14 w-14 rounded-xl bg-slate-700/50" />
                <div className="h-6 w-20 rounded-full bg-slate-700/50" />
              </div>
              <div className="mt-6 h-5 w-2/3 rounded bg-slate-700/50" />
              <div className="mt-3 h-3 w-1/2 rounded bg-slate-700/40" />
              <div className="mt-3 h-3 w-full rounded bg-slate-700/40" />
              <div className="mt-7 h-10 rounded-xl bg-slate-700/40" />
            </div>
          ))}
        </div>
      ) : filteredShops.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-[#111c2e] px-6 py-16 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
            <Store size={30} />
          </div>
          <h3 className="mt-5 text-xl font-extrabold text-slate-100">
            No shops found
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
            {search || filter !== 'All'
              ? 'Try changing your search keyword or selected status filter.'
              : 'There are no registered shops to display right now.'}
          </p>
          {(search || filter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setFilter('All')
              }}
              className="mt-5 rounded-xl border border-teal-400/20 bg-teal-400/15 px-5 py-2.5 text-sm font-bold text-teal-200 transition hover:bg-teal-400/25"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredShops.map((shop) => {
            const isActive = Number(shop.is_active ?? 1) === 1

            return (
              <article
                key={shop.id}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111c2e] shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-teal-400/25 hover:shadow-teal-950/20"
              >
                <div className="relative flex h-32 items-center justify-between overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-[#17283d] via-[#142338] to-[#10313a] px-5">
                  <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-teal-400/15 blur-2xl" />
                  <div className="absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-cyan-300/10 blur-2xl" />

                  <div className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] text-teal-200 shadow-lg backdrop-blur-sm">
                    {shop.logo_url ? (
                      <img
                        src={getImageUrl(shop.logo_url)}
                        alt={shop.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Store size={32} />
                    )}
                  </div>

                  <span
                    className={`relative inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur-md ${
                      isActive
                        ? 'border-emerald-300/30 bg-emerald-400/15 text-emerald-200'
                        : 'border-rose-300/30 bg-rose-400/15 text-rose-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? 'bg-emerald-300' : 'bg-rose-300'
                      }`}
                    />
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div className="min-h-[105px]">
                    <h3 className="line-clamp-1 text-lg font-extrabold text-slate-100 transition group-hover:text-teal-300">
                      {shop.name}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                      <MapPin size={15} className="shrink-0 text-teal-400" />
                      <span className="line-clamp-1">
                        {shop.location || 'Location not provided'}
                      </span>
                    </p>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-400">
                      {shop.description || 'No description available.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 border-t border-white/[0.06] pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedShop(shop)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm font-bold text-slate-300 transition hover:border-teal-400/30 hover:bg-teal-400/10 hover:text-teal-200"
                    >
                      <Eye size={16} />
                      Details
                    </button>

                    <button
                      type="button"
                      onClick={() => updateShopStatus(shop)}
                      disabled={updatingId === shop.id}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isActive
                          ? 'border-rose-400/15 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20'
                          : 'border-emerald-400/15 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20'
                      }`}
                    >
                      {updatingId === shop.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Power size={16} />
                      )}
                      {updatingId === shop.id
                        ? 'Updating...'
                        : isActive
                          ? 'Deactivate'
                          : 'Activate'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {selectedShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060d18]/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedShop(null)
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#111c2e] shadow-2xl shadow-black/40">
            <div className="relative overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-[#17283d] to-[#10313a] px-6 py-7 text-white">
              <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-teal-400/15 blur-3xl" />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-[0.18em] text-teal-300">
                    SHOP INFORMATION
                  </p>
                  <h2 className="mt-2 text-2xl font-black">Shop Details</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Registered shop profile
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedShop(null)}
                  className="rounded-xl border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-teal-400/15 bg-teal-400/10 text-teal-300">
                  {selectedShop.logo_url ? (
                    <img
                      src={getImageUrl(selectedShop.logo_url)}
                      alt={selectedShop.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Building2 size={29} />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-xl font-extrabold text-slate-100">
                    {selectedShop.name}
                  </h3>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                      Number(selectedShop.is_active ?? 1) === 1
                        ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                        : 'border-rose-400/20 bg-rose-400/10 text-rose-300'
                    }`}
                  >
                    {Number(selectedShop.is_active ?? 1) === 1
                      ? 'Active Shop'
                      : 'Inactive Shop'}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-white/[0.06] bg-[#0c1727] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Location
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
                    <MapPin size={16} className="text-teal-400" />
                    {selectedShop.location || 'Not provided'}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-[#0c1727] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Description
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {selectedShop.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSelectedShop(null)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.05]"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => updateShopStatus(selectedShop)}
                  disabled={updatingId === selectedShop.id}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition disabled:opacity-50 ${
                    Number(selectedShop.is_active ?? 1) === 1
                      ? 'border-rose-400/20 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20'
                      : 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20'
                  }`}
                >
                  {updatingId === selectedShop.id ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Power size={16} />
                  )}
                  {Number(selectedShop.is_active ?? 1) === 1
                    ? 'Deactivate Shop'
                    : 'Activate Shop'}
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
