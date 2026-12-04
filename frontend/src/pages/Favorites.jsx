
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Heart,
  Search,
  MapPin,
  Star,
  Store,
  Utensils,
  Trash2,
  LoaderCircle,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  X,
  Bookmark,
  Package,
  ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/api\/?$/, '')

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl
  }

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
}

function FavoriteImage({ item }) {
  const [imageFailed, setImageFailed] = useState(false)

  const imageUrl = getImageUrl(item.image)
  const Icon = item.type === 'shop' ? Store : Utensils

  return (
    <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-[#172d40] via-[#17243a] to-[#252044]">
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={item.name}
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-[30px] border border-cyan-300/10 bg-white/[0.06] text-cyan-300 shadow-xl">
            <Icon size={43} strokeWidth={1.5} />
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#081321]/70 via-transparent to-[#081321]/20" />

      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101e30]/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-200 shadow-sm backdrop-blur">
        {item.type === 'shop' ? (
          <Store size={12} />
        ) : (
          <Utensils size={12} />
        )}
        {item.type === 'shop' ? 'Shop' : 'Food'}
      </span>

      <div className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full border border-rose-400/20 bg-[#101e30]/90 px-3 py-1.5 text-xs font-bold text-rose-300 shadow-sm backdrop-blur">
        <Heart size={13} className="fill-rose-400" />
        Saved
      </div>
    </div>
  )
}

function FavoriteCard({ item, removing, onRemove, onView }) {
  const key = `${item.type}-${item.id}`

  return (
    <article className="group overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111e30] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:shadow-xl hover:shadow-cyan-950/20">
      <div className="relative">
        <FavoriteImage item={item} />

        <button
          onClick={() => onRemove(item)}
          disabled={removing === key}
          title="Remove from favorites"
          aria-label={`Remove ${item.name} from favorites`}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#101e30]/90 text-rose-400 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {removing === key ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Trash2 size={17} />
          )}
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-white transition group-hover:text-cyan-300">
              {item.name}
            </h3>

            {item.type === 'shop' ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin size={14} className="shrink-0 text-teal-400" />
                <span className="truncate">
                  {item.location || 'Location not available'}
                </span>
              </p>
            ) : (
              <p className="mt-2 truncate text-xs font-medium text-slate-400">
                From <span className="text-cyan-300">{item.shop}</span>
              </p>
            )}
          </div>

          {Number(item.rating) > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/15 bg-amber-400/10 px-2.5 py-1.5 text-xs font-bold text-amber-300">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              {Number(item.rating).toFixed(1)}
            </span>
          )}
        </div>

        <p className="mt-4 min-h-[42px] text-sm leading-relaxed text-slate-400">
          {item.description || 'No description available.'}
        </p>

        {item.type === 'food' && (
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Price
              </p>
              <p className="mt-1 text-xl font-black text-white">
                ৳{Number(item.price || 0).toFixed(2)}
              </p>
            </div>

            <span
              className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                item.isAvailable
                  ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                  : 'border-rose-400/20 bg-rose-400/10 text-rose-300'
              }`}
            >
              {item.isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
        )}

        {item.type === 'shop' && (
          <div className="mt-4 border-t border-white/[0.07] pt-4">
            <p className="text-xs font-medium text-slate-500">
              Saved to your favorite shops
            </p>
          </div>
        )}

        <button
          onClick={() => onView(item)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/10 transition-all hover:-translate-y-0.5 hover:brightness-110"
        >
          {item.type === 'shop' ? 'View Shop' : 'View Food Shop'}
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </article>
  )
}

function FavoriteSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#111e30]"
        >
          <div className="h-52 animate-pulse bg-white/[0.05]" />
          <div className="space-y-4 p-6">
            <div className="h-5 w-3/4 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-3 w-1/2 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-10 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-11 animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyFavorites({ search, onExplore, onReset }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-[#111e30]/80 px-5 py-16 text-center sm:py-20">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-500/10 text-cyan-300">
        {search ? <Search size={34} /> : <ShoppingBag size={34} />}
      </div>

      <h3 className="mt-6 text-xl font-extrabold tracking-tight text-white">
        {search ? 'No matching favorites' : 'Your favorites are waiting'}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
        {search
          ? 'We could not find anything matching your search. Try another keyword.'
          : 'Save your favorite shops and delicious food items to find them easily whenever you need.'}
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {search && (
          <button
            onClick={onReset}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.06]"
          >
            Clear Search
          </button>
        )}

        <button
          onClick={onExplore}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/10 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          Explore Shops
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

export default function Favorites() {
  const navigate = useNavigate()

  const [favorites, setFavorites] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState(null)

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      setLoading(true)

      const [shopsResponse, foodResponse] = await Promise.all([
        api.get('/favorites/shops'),
        api.get('/favorites/food-items'),
      ])

      const shops = (shopsResponse.data.data || []).map((shop) => ({
        id: shop.id,
        type: 'shop',
        name: shop.name,
        description: shop.description,
        location: shop.location,
        rating: shop.overall_rating,
        image: shop.logo_url,
      }))

      const foods = (foodResponse.data.data || []).map((food) => ({
        id: food.id,
        type: 'food',
        name: food.name,
        shop: food.shop_name,
        shopId: food.shop_id,
        description: food.description,
        rating: food.avg_rating,
        image: food.image_url,
        price: food.final_price ?? food.price,
        isAvailable: Boolean(food.is_available),
      }))

      setFavorites([...shops, ...foods])
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load favorites.'
      )
    } finally {
      setLoading(false)
    }
  }

  const filteredFavorites = useMemo(() => {
    return favorites.filter((item) => {
      const matchesTab =
        activeTab === 'all' || item.type === activeTab

      const keyword = search.trim().toLowerCase()

      const matchesSearch =
        item.name?.toLowerCase().includes(keyword) ||
        item.shop?.toLowerCase().includes(keyword) ||
        item.location?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)

      return matchesTab && matchesSearch
    })
  }, [favorites, activeTab, search])

  const counts = useMemo(
    () => ({
      all: favorites.length,
      shop: favorites.filter((item) => item.type === 'shop').length,
      food: favorites.filter((item) => item.type === 'food').length,
    }),
    [favorites]
  )

  const removeFavorite = async (item) => {
    const key = `${item.type}-${item.id}`

    try {
      setRemoving(key)

      if (item.type === 'shop') {
        await api.delete(`/favorites/shops/${item.id}`)
      } else {
        await api.delete(`/favorites/food-items/${item.id}`)
      }

      setFavorites((current) =>
        current.filter(
          (favorite) =>
            !(favorite.type === item.type && favorite.id === item.id)
        )
      )

      toast.success('Removed from favorites.')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to remove favorite.'
      )
    } finally {
      setRemoving(null)
    }
  }

  const handleView = (item) => {
    navigate(
      item.type === 'shop'
        ? `/shops/${item.id}`
        : `/shops/${item.shopId}`
    )
  }

  const tabs = [
    { id: 'all', label: 'All Favorites', icon: Heart },
    { id: 'shop', label: 'Shops', icon: Store },
    { id: 'food', label: 'Food Items', icon: Utensils },
  ]

  return (
    <div className="mx-auto max-w-6xl pb-12 text-slate-100">
      {/* HERO */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-[#102b3c] via-[#10243a] to-[#241b43] px-6 py-9 shadow-xl shadow-black/20 sm:px-9 sm:py-11">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-cyan-200">
              <Sparkles size={13} />
              Your Personal Collection
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              My Favorites<span className="text-teal-400">.</span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              All the shops and delicious food you love, saved in one
              place. Find your next favorite anytime.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3.5 py-2">
                <Heart size={15} className="fill-rose-400 text-rose-400" />
                {counts.all} Saved Items
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3.5 py-2">
                <Store size={15} className="text-cyan-300" />
                {counts.shop} Shops
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3.5 py-2">
                <Utensils size={15} className="text-teal-300" />
                {counts.food} Food Items
              </span>
            </div>
          </div>

          <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-[36px] border border-white/10 bg-white/[0.07] text-rose-300 shadow-2xl backdrop-blur sm:flex">
            <Heart size={68} strokeWidth={1.3} className="fill-rose-400/20" />
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="mb-7 rounded-2xl border border-white/[0.08] bg-[#111e30] p-4 shadow-lg shadow-black/10 sm:p-5">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            size={19}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shops, food items, locations..."
            className="w-full rounded-xl border border-white/[0.09] bg-[#0c1929] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/40 focus:ring-4 focus:ring-cyan-400/10"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const selected = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                  selected
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-md shadow-teal-500/15'
                    : 'border border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-cyan-400/20 hover:bg-cyan-400/5 hover:text-cyan-300'
                }`}
              >
                <Icon
                  size={16}
                  className={selected && tab.id === 'all' ? 'fill-white' : ''}
                />
                {tab.label}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                    selected
                      ? 'bg-white/20 text-white'
                      : 'bg-white/[0.06] text-slate-400'
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* COLLECTION HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-white">
            {activeTab === 'all'
              ? 'Your Saved Collection'
              : activeTab === 'shop'
                ? 'Favorite Shops'
                : 'Favorite Food Items'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {loading
              ? 'Getting your saved items...'
              : `${filteredFavorites.length} ${
                  filteredFavorites.length === 1 ? 'item' : 'items'
                } found`}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Bookmark size={15} className="text-cyan-400" />
          Saved by you
        </div>
      </div>

      {/* FAVORITES GRID */}
      {loading ? (
        <FavoriteSkeleton />
      ) : filteredFavorites.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFavorites.map((item) => {
            const key = `${item.type}-${item.id}`

            return (
              <FavoriteCard
                key={key}
                item={item}
                removing={removing}
                onRemove={removeFavorite}
                onView={handleView}
              />
            )
          })}
        </div>
      ) : (
        <EmptyFavorites
          search={search}
          onExplore={() => navigate('/shops')}
          onReset={() => {
            setSearch('')
            setActiveTab('all')
          }}
        />
      )}

      {/* FOOTER CTA */}
      {!loading && favorites.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/10 bg-gradient-to-r from-[#142b3c] to-[#19243b] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10 text-cyan-300">
              <Package size={19} />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                Looking for something new?
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Discover more shops and food around your campus.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/shops')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-300 transition hover:text-teal-300"
          >
            Explore Shops
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  )
}
