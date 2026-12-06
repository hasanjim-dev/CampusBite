
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  MapPin,
  ArrowUpRight,
  SlidersHorizontal,
  UtensilsCrossed,
  Clock,
  X,
  Store,
  RefreshCw,
  Star,
  Sparkles,
  Heart,
  ArrowRight,
  ChevronRight,
  MessageCircle,
} from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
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

function ShopCard({
  shop,
  isFavorite,
  onToggleFavorite,
  favoriteLoading,
  canFavorite,
}) {
  const navigate = useNavigate()
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-700/70 bg-[#172438] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400/40 hover:shadow-xl hover:shadow-teal-950/20">
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-[#1b3048] via-[#14243a] to-[#101b2d]">
        {shop.logo_url && !imageFailed ? (
          <img
            src={getImageUrl(shop.logo_url)}
            alt={shop.name}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-teal-400/10 bg-teal-400/10 text-teal-300 shadow-xl">
              <Store size={38} strokeWidth={1.5} />
            </div>
            <span className="text-sm font-semibold text-teal-300/70">
              CampusBite Shop
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#071421]/90 via-transparent to-black/20" />

        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-[#0b1424]/85 px-3 py-1.5 text-xs font-bold text-teal-200 shadow-lg backdrop-blur-md">
            <Sparkles size={13} />
            Campus Shop
          </span>
        </div>

        {canFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(shop.id)}
            disabled={favoriteLoading}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0b1424]/90 text-slate-300 shadow-lg backdrop-blur transition hover:scale-110 hover:border-rose-400/30 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {favoriteLoading ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Star
                size={19}
                className={
                  isFavorite
                    ? 'fill-rose-400 text-rose-400'
                    : 'text-slate-300'
                }
              />
            )}
          </button>
        )}

        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="line-clamp-1 text-xl font-bold text-white drop-shadow-md">
            {shop.name}
          </h3>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <p className="mb-5 min-h-[48px] text-sm leading-6 text-slate-400">
          {shop.description || 'Discover this campus shop on CampusBite.'}
        </p>

        <div className="space-y-3 border-t border-slate-700/70 pt-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/10 text-teal-300">
              <MapPin size={16} />
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-xs font-medium text-slate-500">Location</p>
              <p className="mt-1 line-clamp-1 text-sm font-medium text-slate-300">
                {shop.location || 'Location not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <Clock size={16} />
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-xs font-medium text-slate-500">Opening Hours</p>
              <p className="mt-1 line-clamp-1 text-sm font-medium text-slate-300">
                {shop.opening_hours || 'Opening hours not provided'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
              <MessageCircle size={16} />
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-xs font-medium text-slate-500">
                Customer Reviews
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-300">
                {shop.review_count ?? 0}{' '}
                {(shop.review_count ?? 0) === 1 ? 'Review' : 'Reviews'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/shops/${shop.id}`)}
          className="mt-6 flex w-full items-center justify-between rounded-xl border border-teal-400/20 bg-teal-400/5 px-5 py-3.5 text-sm font-semibold text-teal-200 transition duration-300 hover:border-teal-400/40 hover:bg-teal-500 hover:text-[#071421]"
        >
          <span className="flex items-center gap-2">
            Explore Shop
            <ArrowUpRight size={17} />
          </span>
          <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  )
}

function ShopSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-700/70 bg-[#172438]">
      <div className="h-56 animate-pulse bg-slate-800" />
      <div className="space-y-4 p-6">
        <div className="h-5 w-2/3 animate-pulse rounded-lg bg-slate-800" />
        <div className="h-4 w-full animate-pulse rounded-lg bg-slate-800" />
        <div className="h-4 w-4/5 animate-pulse rounded-lg bg-slate-800" />
        <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
      </div>
    </div>
  )
}

export default function Shops() {
  const { user } = useAuth()

  const [favoriteShopIds, setFavoriteShopIds] = useState(new Set())
  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState(new Set())
  const [shops, setShops] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchShops = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/shops')

      if (response.data.success) {
        const shopList = response.data.shops || []

        const shopsWithReviewCount = await Promise.all(
          shopList.map(async (shop) => {
            try {
              const reviewResponse = await api.get('/reviews', {
                params: {
                  shop_id: shop.id,
                  page: 1,
                  limit: 1,
                },
              })

              return {
                ...shop,
                review_count: Number(
                  reviewResponse.data.pagination?.total || 0
                ),
              }
            } catch (error) {
              console.error(`Failed to load reviews for shop ${shop.id}:`, error)
              return { ...shop, review_count: 0 }
            }
          })
        )

        setShops(shopsWithReviewCount)
      } else {
        setError(response.data.message || 'Failed to load shops.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load shops. Please check your connection.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShops()
  }, [])

  useEffect(() => {
    if (user?.role !== 'student') {
      setFavoriteShopIds(new Set())
      return
    }

    const fetchFavoriteShops = async () => {
      try {
        const response = await api.get('/favorites/shops')
        const favoriteIds = (response.data.data || []).map((shop) =>
          Number(shop.id),
        )

        setFavoriteShopIds(new Set(favoriteIds))
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            'Failed to load favorite shops.',
        )
      }
    }

    fetchFavoriteShops()
  }, [user?.role])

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
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update favorites.',
      )
    } finally {
      setFavoriteLoadingIds((current) => {
        const updated = new Set(current)
        updated.delete(id)
        return updated
      })
    }
  }

  const filteredShops = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return shops.filter(
      (shop) =>
        shop.name?.toLowerCase().includes(keyword) ||
        shop.description?.toLowerCase().includes(keyword) ||
        shop.location?.toLowerCase().includes(keyword),
    )
  }, [shops, search])

  return (
    <div className="space-y-8 pb-12">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-700/60 bg-[#111f33] px-6 py-12 text-slate-100 shadow-2xl shadow-black/20 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#192e46] via-[#12243a] to-[#101b30]" />

        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border-[45px] border-teal-400/10" />
        <div className="absolute -bottom-40 right-1/4 -z-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-10 top-10 -z-10 hidden h-20 w-20 rounded-full bg-teal-400/10 blur-xl sm:block" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 text-xs font-bold tracking-wider text-teal-300">
            <Sparkles size={15} />
            THE CAMPUS FOOD EXPERIENCE
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
            Find your next
            <span className="block bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
              favorite food spot.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
            From quick bites to delicious meals, discover campus shops,
            explore their food and find places loved by fellow students.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b1424]/40 px-4 py-2 backdrop-blur">
              <Store size={16} className="text-teal-300" />
              Campus Shops
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b1424]/40 px-4 py-2 backdrop-blur">
              <Heart size={16} className="text-rose-400" />
              Student Favorites
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b1424]/40 px-4 py-2 backdrop-blur">
              <UtensilsCrossed size={16} className="text-cyan-300" />
              Food Discovery
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 right-0 hidden h-64 w-64 translate-x-1/4 translate-y-1/4 items-center justify-center rounded-full border border-white/10 lg:flex">
          <div className="flex h-44 w-44 items-center justify-center rounded-full border border-white/10">
            <UtensilsCrossed
              size={76}
              strokeWidth={0.8}
              className="text-teal-300/40"
            />
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
              Discover Something Delicious
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Explore Campus Shops
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Find your favorite places to eat, drink and enjoy.
            </p>
          </div>

          {!loading && !error && (
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-teal-400/20 bg-teal-400/10 px-4 py-2.5">
              <Store size={17} className="text-teal-300" />
              <span className="text-sm font-bold text-teal-200">
                {filteredShops.length}{' '}
                {filteredShops.length === 1 ? 'Shop' : 'Shops'}
              </span>
            </div>
          )}
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
            <Search size={20} className="text-slate-500" />
          </div>

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by shop name or location..."
            className="w-full rounded-2xl border border-slate-700/80 bg-[#172438] py-4 pl-14 pr-14 text-sm text-slate-200 shadow-lg shadow-black/10 outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-4 focus:ring-teal-400/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-teal-400/10 hover:text-teal-300"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </section>

      <section>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <ShopSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-400/20 bg-[#172438] px-5 py-16 text-center shadow-xl shadow-black/10">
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
              onClick={fetchShops}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-bold text-[#071421] transition hover:brightness-110"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredShops.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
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
              {shops.length === 0 ? 'No shops available yet' : 'No shops found'}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              {shops.length === 0
                ? 'There are currently no active shops. Please check back later.'
                : 'We could not find any shops matching your search. Try a different keyword.'}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-bold text-[#071421] transition hover:brightness-110"
              >
                <X size={16} />
                Clear Search
              </button>
            )}
          </div>
        )}
      </section>

      {!loading && !error && shops.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-r from-[#153a3d] via-[#172438] to-[#123047] p-6 shadow-xl shadow-black/10 sm:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-300">
                <UtensilsCrossed size={23} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  Found your favorite spot?
                </h3>
                <p className="mt-1 max-w-lg text-sm leading-6 text-slate-400">
                  Explore a shop, check out its food and share your experience
                  with the CampusBite community.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#0b1424]/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-teal-400/30 hover:bg-teal-500 hover:text-[#071421]"
            >
              Explore Shops
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />
        </section>
      )}
    </div>
  )
}
