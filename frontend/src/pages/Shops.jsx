import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
  Store,
  RefreshCw,
  Sparkles,
  Heart,
  ArrowRight,
  LayoutGrid,
  List,
  ArrowUpDown,
  Tag,
  MessageCircle,
  Star,
} from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import ShopCard from '../components/shops/ShopCard'

function ShopSkeleton({ viewMode = 'grid' }) {
  if (viewMode === 'list') {
    return (
      <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-700/60 bg-[#172438] sm:flex-row">
        <div className="h-52 animate-pulse bg-slate-800 sm:h-auto sm:w-72" />
        <div className="flex-1 space-y-4 p-6">
          <div className="h-5 w-1/3 animate-pulse rounded-lg bg-slate-800" />
          <div className="h-4 w-3/4 animate-pulse rounded-lg bg-slate-800" />
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
            <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
            <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-700/60 bg-[#172438]">
      <div className="h-56 animate-pulse bg-slate-800" />
      <div className="space-y-4 p-6">
        <div className="h-5 w-2/3 animate-pulse rounded-lg bg-slate-800" />
        <div className="h-4 w-full animate-pulse rounded-lg bg-slate-800" />
        <div className="h-11 animate-pulse rounded-xl bg-slate-800" />
        <div className="h-11 animate-pulse rounded-xl bg-slate-800" />
      </div>
    </div>
  )
}

export default function Shops() {
  const { user } = useAuth()
  const searchInputRef = useRef(null)

  const [favoriteShopIds, setFavoriteShopIds] = useState(() => new Set())
  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState(() => new Set())
  const [shops, setShops] = useState([])
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [viewMode, setViewMode] = useState('grid')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadShopsData = useCallback(async () => {
    try {
      setError('')

      const [shopsRes, foodsRes] = await Promise.allSettled([
        api.get('/shops'),
        api.get('/food-items', { params: { page: 1, limit: 100 } }),
      ])

      if (shopsRes.status !== 'fulfilled' || !shopsRes.value.data?.success) {
        const message =
          shopsRes.status === 'fulfilled'
            ? shopsRes.value.data?.message || 'Failed to load shops.'
            : shopsRes.reason?.response?.data?.message ||
              'Unable to load shops. Please check your connection.'
        setError(message)
        return
      }

      const shopList = shopsRes.value.data.shops || []
      const foodList =
        foodsRes.status === 'fulfilled'
          ? foodsRes.value.data?.foodItems || []
          : []

      const foodStatsByShop = new Map()
      for (const item of foodList) {
        const key = Number(item.shop_id)
        const existing = foodStatsByShop.get(key) || {
          itemCount: 0,
          discountedCount: 0,
          ratingSum: 0,
          ratedCount: 0,
        }
        existing.itemCount += 1
        if (Number(item.discount_percent) > 0) {
          existing.discountedCount += 1
        }
        if (Number(item.rating_count) > 0 && Number(item.avg_rating) > 0) {
          existing.ratingSum += Number(item.avg_rating)
          existing.ratedCount += 1
        }
        foodStatsByShop.set(key, existing)
      }

      const enrichedShops = await Promise.all(
        shopList.map(async (shop) => {
          const foodStats = foodStatsByShop.get(Number(shop.id)) || {
            itemCount: 0,
            discountedCount: 0,
            ratingSum: 0,
            ratedCount: 0,
          }

          try {
            const reviewResponse = await api.get('/reviews', {
              params: {
                shop_id: shop.id,
                page: 1,
                limit: 20,
              },
            })

            const reviewRows = reviewResponse.data?.reviews || []
            const reviewTotal = Number(
              reviewResponse.data?.pagination?.total ?? reviewRows.length
            )

            const reviewAvg =
              reviewRows.length > 0
                ? reviewRows.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
                  reviewRows.length
                : foodStats.ratedCount > 0
                  ? foodStats.ratingSum / foodStats.ratedCount
                  : 0

            return {
              ...shop,
              review_count: reviewTotal,
              avg_rating: reviewAvg,
              item_count: foodStats.itemCount,
              discounted_count: foodStats.discountedCount,
            }
          } catch {
            return {
              ...shop,
              review_count: 0,
              avg_rating:
                foodStats.ratedCount > 0
                  ? foodStats.ratingSum / foodStats.ratedCount
                  : 0,
              item_count: foodStats.itemCount,
              discounted_count: foodStats.discountedCount,
            }
          }
        })
      )

      setShops(enrichedShops)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load shops. Please check your connection.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const init = async () => {
      if (active) {
        await loadShopsData()
      }
    }
    init()
    return () => {
      active = false
    }
  }, [loadShopsData])

  useEffect(() => {
    let active = true

    const fetchFavoriteShops = async () => {
      if (user?.role !== 'student') {
        if (active) setFavoriteShopIds(new Set())
        return
      }

      try {
        const response = await api.get('/favorites/shops')
        const favoriteIds = (response.data.data || []).map((shop) =>
          Number(shop.id)
        )
        if (active) {
          setFavoriteShopIds(new Set(favoriteIds))
        }
      } catch (err) {
        if (active) {
          toast.error(
            err.response?.data?.message || 'Failed to load favorite shops.'
          )
        }
      }
    }

    fetchFavoriteShops()
    return () => {
      active = false
    }
  }, [user?.role])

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
    loadShopsData()
  }

  const toggleFavorite = async (shopId) => {
    const id = Number(shopId)
    const isFavorite = favoriteShopIds.has(id)

    try {
      setFavoriteLoadingIds((current) => new Set([...current, id]))

      if (isFavorite) {
        await api.delete(`/favorites/shops/${id}`)
        setFavoriteShopIds((current) => {
          const updated = new Set(current)
          updated.delete(id)
          return updated
        })
        toast.success('Shop removed from favorites.')
      } else {
        await api.post(`/favorites/shops/${id}`)
        setFavoriteShopIds((current) => new Set([...current, id]))
        toast.success('Shop added to favorites.')
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update favorites.'
      )
    } finally {
      setFavoriteLoadingIds((current) => {
        const updated = new Set(current)
        updated.delete(id)
        return updated
      })
    }
  }

  const summaryStats = useMemo(() => {
    const totalReviews = shops.reduce(
      (sum, s) => sum + Number(s.review_count || 0),
      0
    )
    const totalDishes = shops.reduce(
      (sum, s) => sum + Number(s.item_count || 0),
      0
    )
    const dealShops = shops.filter((s) => Number(s.discounted_count || 0) > 0).length
    const reviewedShops = shops.filter((s) => Number(s.review_count || 0) > 0).length
    const favShops = shops.filter((s) => favoriteShopIds.has(Number(s.id))).length

    return {
      totalReviews,
      totalDishes,
      dealShops,
      reviewedShops,
      favShops,
    }
  }, [shops, favoriteShopIds])

  const filteredShops = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    const filtered = shops.filter((shop) => {
      const matchesSearch =
        !keyword ||
        shop.name?.toLowerCase().includes(keyword) ||
        shop.description?.toLowerCase().includes(keyword) ||
        shop.location?.toLowerCase().includes(keyword) ||
        shop.opening_hours?.toLowerCase().includes(keyword)

      if (!matchesSearch) return false

      if (activeFilter === 'reviewed') {
        return Number(shop.review_count || 0) > 0
      }
      if (activeFilter === 'deals') {
        return Number(shop.discounted_count || 0) > 0
      }
      if (activeFilter === 'favorites') {
        return favoriteShopIds.has(Number(shop.id))
      }

      return true
    })

    const sorted = [...filtered]
    if (sortBy === 'reviews') {
      sorted.sort((a, b) => Number(b.review_count || 0) - Number(a.review_count || 0))
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => Number(b.avg_rating || 0) - Number(a.avg_rating || 0))
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      )
    }

    return sorted
  }, [shops, search, activeFilter, sortBy, favoriteShopIds])

  const filterChips = [
    { key: 'all', label: 'All Shops', count: shops.length, icon: Store },
    {
      key: 'reviewed',
      label: 'Most Reviewed',
      count: summaryStats.reviewedShops,
      icon: MessageCircle,
    },
    {
      key: 'deals',
      label: 'Has Deals',
      count: summaryStats.dealShops,
      icon: Tag,
    },
    ...(user?.role === 'student'
      ? [
          {
            key: 'favorites',
            label: 'Favorites',
            count: summaryStats.favShops,
            icon: Heart,
          },
        ]
      : []),
  ]

  const hasActiveFilters =
    search.trim() !== '' || activeFilter !== 'all' || sortBy !== 'newest'

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-700/60 bg-[#111f33] px-6 py-10 text-slate-100 shadow-2xl shadow-black/25 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#192f48] via-[#12243a] to-[#0f1a2d]" />
        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border-[45px] border-teal-400/10" />
        <div className="absolute -bottom-40 right-1/4 -z-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-4 py-1.5 text-xs font-bold tracking-wider text-teal-300">
              <Sparkles size={14} />
              THE CAMPUS FOOD EXPERIENCE
            </div>

            <h1 className="text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Find your next
              <span className="block bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 bg-clip-text text-transparent">
                favorite food spot.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore campus shops, browse live menus and deals, and read
              authentic reviews from fellow students.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-extrabold text-[#06202a] shadow-lg shadow-teal-500/20 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <Search size={16} />
                Browse Shops
              </button>

              {user?.role === 'student' && (
                <Link
                  to="/favorites"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0b1424]/60 px-5 py-3 text-sm font-bold text-slate-200 backdrop-blur transition hover:border-rose-400/40 hover:text-rose-300"
                >
                  <Heart size={16} className="text-rose-400" />
                  Saved ({summaryStats.favShops})
                </Link>
              )}
            </div>
          </div>

          {/* Live Platform Stats */}
          {!loading && !error && (
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:min-w-[360px]">
              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">
                  <Store size={16} />
                </div>
                <p className="text-2xl font-black text-white">{shops.length}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Active Shops
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                  <UtensilsCrossed size={16} />
                </div>
                <p className="text-2xl font-black text-white">
                  {summaryStats.totalDishes}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Menu Items
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1424]/55 p-4 backdrop-blur-md">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                  <Star size={16} />
                </div>
                <p className="text-2xl font-black text-white">
                  {summaryStats.totalReviews}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  Reviews
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Search & Discovery Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
              Discover Something Delicious
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Explore Campus Shops
            </h2>
          </div>

          {!loading && !error && (
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-teal-400/20 bg-teal-400/10 px-4 py-2">
              <Store size={16} className="text-teal-300" />
              <span className="text-sm font-bold text-teal-200">
                {filteredShops.length}{' '}
                {filteredShops.length === 1 ? 'Shop' : 'Shops'}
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
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by shop name, location, food vibe or hours... (Press /)"
                className="w-full rounded-2xl border border-slate-700/80 bg-[#0d1829] py-3.5 pl-12 pr-12 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-4 focus:ring-teal-400/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-teal-400/15 hover:text-teal-300"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0d1829] px-3.5 py-2.5 sm:flex-none">
                <ArrowUpDown size={15} className="shrink-0 text-teal-300" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort shops"
                  className="w-full bg-transparent text-sm font-semibold text-slate-200 outline-none sm:w-40"
                >
                  <option value="newest" className="bg-[#0d1829]">
                    Newest First
                  </option>
                  <option value="reviews" className="bg-[#0d1829]">
                    Most Reviewed
                  </option>
                  <option value="rating" className="bg-[#0d1829]">
                    Highest Rated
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
                      ? 'bg-teal-400/20 text-teal-300'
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
                      ? 'bg-teal-400/20 text-teal-300'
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
                const active = activeFilter === chip.key
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setActiveFilter(chip.key)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-teal-400/40 bg-teal-400/15 text-teal-200 shadow-sm'
                        : 'border-white/[0.08] bg-[#0d1829]/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <Icon size={13} />
                    {chip.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-teal-400/20 text-teal-200'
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
                  setActiveFilter('all')
                  setSortBy('newest')
                }}
                className="text-xs font-bold text-teal-300 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Shops Grid / List */}
      <section>
        {loading ? (
          <div
            className={
              viewMode === 'list'
                ? 'space-y-5'
                : 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3'
            }
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <ShopSkeleton key={item} viewMode={viewMode} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-400/20 bg-[#172438] px-5 py-16 text-center shadow-xl shadow-black/15">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-red-400">
              <RefreshCw size={28} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-white">
              Unable to load shops
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              {error}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-bold text-[#071421] transition hover:brightness-110"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredShops.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'space-y-5'
                : 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3'
            }
          >
            {filteredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                viewMode={viewMode}
                isFavorite={favoriteShopIds.has(Number(shop.id))}
                onToggleFavorite={toggleFavorite}
                favoriteLoading={favoriteLoadingIds.has(Number(shop.id))}
                canFavorite={user?.role === 'student'}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-[#172438]/70 px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-300">
              {shops.length === 0 ? (
                <Store size={30} />
              ) : (
                <SlidersHorizontal size={30} />
              )}
            </div>

            <h3 className="mt-5 text-xl font-bold text-white">
              {shops.length === 0
                ? 'No shops available yet'
                : 'No shops match your filters'}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              {shops.length === 0
                ? 'There are currently no active shops. Please check back later.'
                : 'Try adjusting your search keywords or resetting the active filters.'}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setActiveFilter('all')
                  setSortBy('newest')
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-bold text-[#071421] transition hover:brightness-110"
              >
                <X size={16} />
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      {!loading && !error && shops.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-r from-[#153a3d] via-[#172438] to-[#123047] p-6 shadow-xl shadow-black/15 sm:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-400/15 text-teal-300">
                <UtensilsCrossed size={23} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  Found your favorite campus spot?
                </h3>
                <p className="mt-1 max-w-lg text-sm leading-6 text-slate-300">
                  Explore a shop&apos;s menu, discover discounts, and share your
                  experience with the CampusBite community.
                </p>
              </div>
            </div>

            {user?.role === 'student' ? (
              <Link
                to="/reviews/new"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-extrabold text-[#071421] transition hover:brightness-110"
              >
                Write a Review
                <ArrowRight size={16} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-[#0b1424]/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-teal-400/35 hover:bg-teal-500 hover:text-[#071421]"
              >
                Back to Top
                <ArrowRight size={17} />
              </button>
            )}
          </div>
          <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />
        </section>
      )}
    </div>
  )
}
