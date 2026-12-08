import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  MapPin,
  Clock,
  Star,
  ArrowLeft,
  MessageCircle,
  UtensilsCrossed,
  Store,
  AlertCircle,
  Phone,
  Mail,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Heart,
  Share2,
  Copy,
  RefreshCw,
  Tag,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { getImageUrl } from '../utils/imageUrl'
import ShopMenuSection from '../components/shops/ShopMenuSection'
import ShopReviewsSection from '../components/shops/ShopReviewsSection'

function ShopDetailsSkeleton() {
  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-7 h-5 w-32 rounded bg-slate-700/50" />

        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#111e30]">
          <div className="h-64 bg-slate-700/50 md:h-80" />

          <div className="space-y-5 p-6 md:p-9">
            <div className="h-8 w-64 rounded bg-slate-700/50" />
            <div className="h-4 w-full max-w-xl rounded bg-slate-700/50" />
            <div className="h-4 w-40 rounded bg-slate-700/50" />

            <div className="flex flex-wrap gap-3 pt-3">
              <div className="h-12 w-40 rounded-xl bg-slate-700/50" />
              <div className="h-12 w-40 rounded-xl bg-slate-700/50" />
            </div>
          </div>
        </div>

        <div className="mb-7 mt-10 flex gap-4">
          <div className="h-12 w-36 rounded-xl bg-slate-700/50" />
          <div className="h-12 w-36 rounded-xl bg-slate-700/50" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl bg-[#111e30]"
            >
              <div className="h-52 bg-slate-700/50" />
              <div className="space-y-4 p-5">
                <div className="h-5 w-36 rounded bg-slate-700/50" />
                <div className="h-4 w-full rounded bg-slate-700/50" />
                <div className="h-6 w-24 rounded bg-slate-700/50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ShopDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [shop, setShop] = useState(null)
  const [menu, setMenu] = useState([])
  const [reviews, setReviews] = useState([])
  const [activeTab, setActiveTab] = useState('menu')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [heroImageFailed, setHeroImageFailed] = useState(false)

  const [isShopFavorite, setIsShopFavorite] = useState(false)
  const [shopFavoriteLoading, setShopFavoriteLoading] = useState(false)
  const [favoriteFoodIds, setFavoriteFoodIds] = useState(() => new Set())
  const [favoriteFoodLoadingIds, setFavoriteFoodLoadingIds] = useState(
    () => new Set()
  )

  const isStudent = user?.role === 'student'

  useEffect(() => {
    let cancelled = false

    const loadShopDetails = async () => {
      try {
        const [shopResponse, menuResponse, reviewResponse] = await Promise.all([
          api.get(`/shops/${id}`),
          api.get(`/food-items?shop_id=${id}&limit=100`),
          api.get(`/reviews?shop_id=${id}&limit=50`),
        ])

        if (cancelled) return

        setShop(shopResponse.data.shop)
        setMenu(menuResponse.data.foodItems || [])
        setReviews(reviewResponse.data.reviews || [])
        setHeroImageFailed(false)
        setError('')
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              'Unable to load shop details. Please try again.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadShopDetails()

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    let cancelled = false

    const loadFavorites = async () => {
      if (!isStudent) {
        if (!cancelled) {
          setIsShopFavorite(false)
          setFavoriteFoodIds(new Set())
        }
        return
      }

      try {
        const [favShopsRes, favFoodsRes] = await Promise.all([
          api.get('/favorites/shops'),
          api.get('/favorites/food-items'),
        ])

        if (cancelled) return

        const shopIds = (favShopsRes.data?.data || []).map((item) =>
          Number(item.id)
        )
        const foodIds = (favFoodsRes.data?.data || []).map((item) =>
          Number(item.id)
        )

        setIsShopFavorite(shopIds.includes(Number(id)))
        setFavoriteFoodIds(new Set(foodIds))
      } catch {
        // Non-blocking: favorite badges remain false if fetch fails
      }
    }

    loadFavorites()

    return () => {
      cancelled = true
    }
  }, [id, isStudent])

  const shopStats = useMemo(() => {
    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
          reviews.length
        : 0

    const availableItems = menu.filter(
      (item) => Number(item.is_available) === 1
    ).length
    const dealsCount = menu.filter(
      (item) => Number(item.discount_percent) > 0
    ).length

    return { avgRating, availableItems, dealsCount }
  }, [menu, reviews])

  const handleToggleShopFavorite = async () => {
    if (!isStudent || shopFavoriteLoading) return

    try {
      setShopFavoriteLoading(true)
      if (isShopFavorite) {
        await api.delete(`/favorites/shops/${id}`)
        setIsShopFavorite(false)
        toast.success('Shop removed from favorites.')
      } else {
        await api.post(`/favorites/shops/${id}`)
        setIsShopFavorite(true)
        toast.success('Shop added to favorites.')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update favorites.')
    } finally {
      setShopFavoriteLoading(false)
    }
  }

  const handleToggleFoodFavorite = async (foodItemId) => {
    if (!isStudent) return
    const foodId = Number(foodItemId)
    const isFav = favoriteFoodIds.has(foodId)

    try {
      setFavoriteFoodLoadingIds((prev) => new Set([...prev, foodId]))

      if (isFav) {
        await api.delete(`/favorites/food-items/${foodId}`)
        setFavoriteFoodIds((prev) => {
          const next = new Set(prev)
          next.delete(foodId)
          return next
        })
        toast.success('Dish removed from favorites.')
      } else {
        await api.post(`/favorites/food-items/${foodId}`)
        setFavoriteFoodIds((prev) => new Set([...prev, foodId]))
        toast.success('Dish added to favorites.')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update favorites.')
    } finally {
      setFavoriteFoodLoadingIds((prev) => {
        const next = new Set(prev)
        next.delete(foodId)
        return next
      })
    }
  }

  const handleCopyText = async (value, label) => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied to clipboard.`)
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}.`)
    }
  }

  const handleShareShop = async () => {
    const shareUrl = window.location.href
    try {
      if (navigator.share && shop?.name) {
        await navigator.share({
          title: `${shop.name} — CampusBite`,
          url: shareUrl,
        })
        return
      }
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Shop link copied to clipboard.')
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl)
        toast.success('Shop link copied to clipboard.')
      } catch {
        toast.error('Unable to share link right now.')
      }
    }
  }

  if (loading) {
    return <ShopDetailsSkeleton />
  }

  if (error || !shop) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#111e30] p-8 text-center shadow-2xl shadow-black/20">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-rose-400/10 bg-rose-500/10">
            <AlertCircle size={38} className="text-rose-400" />
          </div>

          <h2 className="text-2xl font-bold text-white">Shop Not Available</h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {error || 'This shop could not be found.'}
          </p>

          <button
            type="button"
            onClick={() => navigate('/shops')}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3 font-semibold text-[#06202a] shadow-lg shadow-cyan-950/30 transition hover:brightness-110"
          >
            <ArrowLeft size={17} />
            Back to Shops
          </button>
        </div>
      </div>
    )
  }

  const logoSrc = getImageUrl(shop.logo_url)

  return (
    <div className="min-h-screen pb-16 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Navigation & Quick Actions */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/shops')}
            className="group inline-flex items-center gap-2.5 text-sm font-semibold text-slate-300 transition hover:text-cyan-300"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#111e30] transition group-hover:border-cyan-400/35 group-hover:bg-cyan-400/10">
              <ArrowLeft size={17} />
            </span>
            Back to Shops
          </button>

          <div className="flex items-center gap-2.5">
            <div className="mr-2 hidden items-center gap-2 text-xs text-slate-500 md:flex">
              <span>CampusBite</span>
              <ChevronRight size={14} />
              <span>Shops</span>
              <ChevronRight size={14} />
              <span className="max-w-40 truncate font-semibold text-cyan-400">
                {shop.name}
              </span>
            </div>

            {isStudent && (
              <button
                type="button"
                onClick={handleToggleShopFavorite}
                disabled={shopFavoriteLoading}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  isShopFavorite
                    ? 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                    : 'border-white/10 bg-[#111e30] text-slate-300 hover:border-rose-400/35 hover:text-rose-300'
                }`}
              >
                {shopFavoriteLoading ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Heart
                    size={15}
                    className={
                      isShopFavorite ? 'fill-rose-400 text-rose-400' : ''
                    }
                  />
                )}
                {isShopFavorite ? 'Saved' : 'Save Shop'}
              </button>
            )}

            <button
              type="button"
              onClick={handleShareShop}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111e30] px-3.5 py-2 text-xs font-bold text-slate-300 transition hover:border-cyan-400/35 hover:text-cyan-300"
            >
              <Share2 size={14} />
              Share
            </button>
          </div>
        </div>

        {/* Shop Hero */}
        <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#111e30] shadow-2xl shadow-black/25">
          <div className="relative h-64 overflow-hidden bg-gradient-to-br from-[#123e50] via-[#15516a] to-[#29214f] sm:h-72 lg:h-[360px]">
            {logoSrc && !heroImageFailed ? (
              <img
                src={logoSrc}
                alt={shop.name}
                onError={() => setHeroImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <div className="flex h-32 w-32 items-center justify-center rounded-[36px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
                  <Store size={66} className="text-cyan-200" />
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071321] via-[#071321]/35 to-black/20" />

            <div className="absolute left-5 right-5 top-5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-[#0b1b2c]/85 px-4 py-1.5 text-xs font-bold text-cyan-200 shadow-lg backdrop-blur-md">
                <Sparkles size={13} />
                CAMPUS FOOD SPOT
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {shopStats.dealsCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/25 bg-rose-500/90 px-3 py-1.5 text-xs font-extrabold text-white shadow-lg">
                    <Tag size={12} />
                    {shopStats.dealsCount}{' '}
                    {shopStats.dealsCount === 1 ? 'Active Deal' : 'Active Deals'}
                  </span>
                )}

                {reviews.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-[#0b1b2c]/85 px-3 py-1.5 text-xs font-extrabold text-amber-300 shadow-lg backdrop-blur-md">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    {shopStats.avgRating.toFixed(1)} ({reviews.length})
                  </span>
                )}
              </div>
            </div>

            <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-8 sm:left-9 sm:right-9">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200 sm:text-sm">
                Welcome to
              </p>

              <h1 className="text-3xl font-black tracking-tight drop-shadow-sm sm:text-4xl lg:text-5xl">
                {shop.name}
                <span className="text-cyan-400">.</span>
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-200">
                {shop.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={16} className="shrink-0 text-cyan-300" />
                    {shop.location}
                  </span>
                )}

                {shop.opening_hours && (
                  <span className="inline-flex items-center gap-2 text-slate-300">
                    <Clock size={16} className="shrink-0 text-teal-300" />
                    {shop.opening_hours}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Shop Information */}
          <div className="p-6 sm:p-8 lg:p-9">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <ShieldCheck size={13} />
                  About this shop
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Discover what&apos;s cooking
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-300/90 sm:text-base">
                  {shop.description ||
                    'Explore the food menu and discover what this shop has to offer.'}
                </p>

                {/* Quick Metric Pills */}
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0c192a] px-3.5 py-2 text-xs font-semibold text-slate-300">
                    <UtensilsCrossed size={14} className="text-cyan-300" />
                    {menu.length} total {menu.length === 1 ? 'dish' : 'dishes'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0c192a] px-3.5 py-2 text-xs font-semibold text-emerald-300">
                    <Sparkles size={14} />
                    {shopStats.availableItems} available now
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0c192a] px-3.5 py-2 text-xs font-semibold text-violet-300">
                    <MessageCircle size={14} />
                    {reviews.length}{' '}
                    {reviews.length === 1 ? 'student review' : 'student reviews'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[360px]">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0c192a] p-4 transition hover:border-cyan-400/25">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10">
                    <Clock size={18} className="text-cyan-300" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Opening Hours
                  </p>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-slate-200">
                    {shop.opening_hours || 'Hours not specified'}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0c192a] p-4 transition hover:border-teal-400/25">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/15 bg-teal-400/10">
                      <MapPin size={18} className="text-teal-300" />
                    </div>
                    {shop.location && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(shop.location, 'Location')}
                        title="Copy location"
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/[0.06] hover:text-teal-300"
                      >
                        <Copy size={13} />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-slate-200">
                    {shop.location || 'Campus location not specified'}
                  </p>
                </div>
              </div>
            </div>

            {(shop.contact_phone || shop.contact_email) && (
              <div className="mt-7 flex flex-col flex-wrap gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:gap-7">
                {shop.contact_phone && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-400/10">
                      <Phone size={17} className="text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Contact Number
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <a
                          href={`tel:${shop.contact_phone}`}
                          className="text-sm font-semibold text-slate-200 hover:text-emerald-300"
                        >
                          {shop.contact_phone}
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(shop.contact_phone, 'Phone number')
                          }
                          title="Copy phone number"
                          className="rounded-md p-1 text-slate-500 transition hover:bg-white/[0.06] hover:text-emerald-300"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {shop.contact_email && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/10">
                      <Mail size={17} className="text-violet-400" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Email Address
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <a
                          href={`mailto:${shop.contact_email}`}
                          className="break-all text-sm font-semibold text-slate-200 hover:text-violet-300"
                        >
                          {shop.contact_email}
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(shop.contact_email, 'Email address')
                          }
                          title="Copy email"
                          className="rounded-md p-1 text-slate-500 transition hover:bg-white/[0.06] hover:text-violet-300"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Section Heading */}
        <section className="mb-6 mt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-400">
                <Sparkles size={15} />
                Explore the shop
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                What are you looking for?
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Browse the menu or read what other students are saying.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Store size={15} className="text-cyan-400" />
              <span>{shop.name}</span>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex w-full gap-2 rounded-2xl border border-white/[0.08] bg-[#111e30]/90 p-2 shadow-lg shadow-black/15 sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold transition sm:flex-none sm:px-7 ${
              activeTab === 'menu'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-[#06202a] shadow-lg shadow-teal-500/20'
                : 'text-slate-400 hover:bg-white/[0.06] hover:text-cyan-300'
            }`}
          >
            <UtensilsCrossed size={17} />
            Menu
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'menu'
                  ? 'bg-black/15 text-[#06202a]'
                  : 'bg-white/[0.07] text-slate-400'
              }`}
            >
              {menu.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold transition sm:flex-none sm:px-7 ${
              activeTab === 'reviews'
                ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/20'
                : 'text-slate-400 hover:bg-white/[0.06] hover:text-violet-300'
            }`}
          >
            <MessageCircle size={17} />
            Reviews
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'reviews'
                  ? 'bg-white/20 text-white'
                  : 'bg-white/[0.07] text-slate-400'
              }`}
            >
              {reviews.length}
            </span>
          </button>
        </div>

        {/* Active Tab Content */}
        {activeTab === 'menu' ? (
          <ShopMenuSection
            menu={menu}
            shopName={shop.name}
            canFavorite={isStudent}
            favoriteFoodIds={favoriteFoodIds}
            favoriteFoodLoadingIds={favoriteFoodLoadingIds}
            onToggleFavoriteFood={handleToggleFoodFavorite}
            onWriteReview={() => navigate('/reviews/new')}
          />
        ) : (
          <ShopReviewsSection
            reviews={reviews}
            onWriteReview={() => navigate('/reviews/new')}
          />
        )}

        {/* Bottom Navigation */}
        <div className="mt-12 flex justify-center border-t border-white/[0.08] pt-6">
          <button
            type="button"
            onClick={() => navigate('/shops')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300"
          >
            <ArrowLeft size={16} />
            Explore More Shops
          </button>
        </div>
      </div>
    </div>
  )
}

export default ShopDetails
