
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  MapPin,
  Clock,
  Star,
  ArrowLeft,
  MessageCircle,
  UtensilsCrossed,
  Store,
  LoaderCircle,
  AlertCircle,
  Phone,
  Mail,
  ChevronRight,
  Sparkles,
  Utensils,
  PencilLine,
  CheckCircle2,
  XCircle,
  ImageOff,
  ShieldCheck,
} from 'lucide-react'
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

function formatPrice(price) {
  return `৳${Number(price || 0).toFixed(2)}`
}

function formatDate(date) {
  if (!date) return ''

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return ''

  return parsedDate.toLocaleDateString('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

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

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-[24px] border border-white/[0.08] bg-[#111e30]/90 px-6 py-14 text-center shadow-lg">
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-500/10">
        <Icon size={34} className="text-cyan-400" />
      </div>

      <h3 className="text-xl font-bold text-white">{title}</h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  )
}

function ShopDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [shop, setShop] = useState(null)
  const [menu, setMenu] = useState([])
  const [reviews, setReviews] = useState([])
  const [activeTab, setActiveTab] = useState('menu')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadShopDetails = async () => {
      setLoading(true)
      setError('')

      try {
        const [shopResponse, menuResponse, reviewResponse] =
          await Promise.all([
            api.get(`/shops/${id}`),
            api.get(`/food-items?shop_id=${id}&limit=100`),
            api.get(`/reviews?shop_id=${id}&limit=50`),
          ])

        if (cancelled) return

        setShop(shopResponse.data.shop)
        setMenu(menuResponse.data.foodItems || [])
        setReviews(reviewResponse.data.reviews || [])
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

          <h2 className="text-2xl font-bold text-white">
            Shop Not Available
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {error || 'This shop could not be found.'}
          </p>

          <button
            onClick={() => navigate('/shops')}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3 font-semibold text-white shadow-lg shadow-cyan-950/30 transition hover:brightness-110"
          >
            <ArrowLeft size={17} />
            Back to Shops
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/shops')}
            className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#111e30] transition group-hover:border-cyan-400/30 group-hover:bg-cyan-400/10">
              <ArrowLeft size={17} />
            </span>
            Back to Shops
          </button>

          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            <span>CampusBite</span>
            <ChevronRight size={14} />
            <span>Shops</span>
            <ChevronRight size={14} />
            <span className="max-w-36 truncate font-semibold text-cyan-400">
              {shop.name}
            </span>
          </div>
        </div>

        {/* Shop Hero */}
        <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#111e30] shadow-2xl shadow-black/20">
          <div className="relative h-60 overflow-hidden bg-gradient-to-br from-[#123e50] via-[#15516a] to-[#29214f] sm:h-72 lg:h-[360px]">
            {shop.logo_url ? (
              <img
                src={getImageUrl(shop.logo_url)}
                alt={shop.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <div className="flex h-32 w-32 items-center justify-center rounded-[36px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
                  <Store size={66} className="text-cyan-200" />
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071321] via-[#071321]/30 to-transparent" />

            <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-[#0b1b2c]/80 px-4 py-2 text-xs font-bold text-cyan-200 shadow-lg backdrop-blur-md">
              <Sparkles size={14} />
              CAMPUS FOOD SPOT
            </div>

            <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-8 sm:left-9">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200 sm:text-sm">
                Welcome to
              </p>

              <h1 className="text-3xl font-black tracking-tight drop-shadow-sm sm:text-4xl lg:text-5xl">
                {shop.name}
                <span className="text-cyan-400">.</span>
              </h1>

              {shop.location && (
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-200 sm:text-base">
                  <MapPin size={17} className="shrink-0 text-cyan-300" />
                  <span>{shop.location}</span>
                </div>
              )}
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

                <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
                  {shop.description ||
                    'Explore the food menu and discover what this shop has to offer.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[360px]">
                {shop.opening_hours && (
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0c192a] p-4 transition hover:border-cyan-400/20">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10">
                      <Clock size={18} className="text-cyan-300" />
                    </div>

                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Opening Hours
                    </p>

                    <p className="mt-1 text-sm font-bold leading-relaxed text-slate-200">
                      {shop.opening_hours}
                    </p>
                  </div>
                )}

                {shop.location && (
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0c192a] p-4 transition hover:border-teal-400/20">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/10 bg-teal-400/10">
                      <MapPin size={18} className="text-teal-300" />
                    </div>

                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Location
                    </p>

                    <p className="mt-1 text-sm font-bold leading-relaxed text-slate-200">
                      {shop.location}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {(shop.contact_phone || shop.contact_email) && (
              <div className="mt-7 flex flex-col flex-wrap gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:gap-7">
                {shop.contact_phone && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/10 bg-emerald-400/10">
                      <Phone size={17} className="text-emerald-400" />
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Contact Number
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-200">
                        {shop.contact_phone}
                      </p>
                    </div>
                  </div>
                )}

                {shop.contact_email && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-400/10">
                      <Mail size={17} className="text-violet-400" />
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Email Address
                      </p>
                      <p className="mt-0.5 break-all text-sm font-semibold text-slate-200">
                        {shop.contact_email}
                      </p>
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
                Explore the menu or see what other students are saying.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Store size={15} className="text-cyan-400" />
              <span>{shop.name}</span>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex w-full gap-2 rounded-2xl border border-white/[0.08] bg-[#111e30]/90 p-2 shadow-lg shadow-black/10 sm:w-fit">
          <button
            onClick={() => setActiveTab('menu')}
            className={`inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold transition sm:flex-none sm:px-7 ${
              activeTab === 'menu'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/15'
                : 'text-slate-400 hover:bg-white/[0.06] hover:text-cyan-300'
            }`}
          >
            <UtensilsCrossed size={17} />
            Menu
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'menu'
                  ? 'bg-white/20 text-white'
                  : 'bg-white/[0.07] text-slate-400'
              }`}
            >
              {menu.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold transition sm:flex-none sm:px-7 ${
              activeTab === 'reviews'
                ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/15'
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

        {/* Menu */}
        {activeTab === 'menu' && (
          <section className="mt-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  Our Menu
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {menu.length} food {menu.length === 1 ? 'item' : 'items'} available in this menu
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-teal-400/15 bg-teal-400/10 px-3 py-2 text-xs font-semibold text-teal-300 sm:flex">
                <Utensils size={14} />
                Freshly listed
              </div>
            </div>

            {menu.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="No Menu Items Yet"
                description="This shop has not added any food items yet. Please check back later."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {menu.map((item) => {
                  const hasDiscount = Number(item.discount_percent) > 0
                  const isAvailable = Number(item.is_available) === 1

                  return (
                    <article
                      key={item.id}
                      className="group overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#111e30] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:shadow-xl hover:shadow-black/20"
                    >
                      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-[#173449] to-[#29214f] sm:h-56">
                        {item.image_url ? (
                          <img
                            src={getImageUrl(item.image_url)}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <UtensilsCrossed size={54} className="text-cyan-400/40" />
                          </div>
                        )}

                        {hasDiscount && (
                          <div className="absolute left-4 top-4 rounded-full border border-rose-300/20 bg-rose-500/90 px-3 py-1.5 text-xs font-extrabold text-white shadow-lg">
                            {item.discount_percent}% OFF
                          </div>
                        )}

                        <div
                          className={`absolute right-4 top-4 rounded-full border px-3 py-1.5 text-[11px] font-bold backdrop-blur-md ${
                            isAvailable
                              ? 'border-emerald-300/20 bg-emerald-500/90 text-white'
                              : 'border-slate-300/10 bg-slate-950/80 text-slate-300'
                          }`}
                        >
                          {isAvailable ? 'Available' : 'Unavailable'}
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-lg font-extrabold leading-snug text-white transition-colors group-hover:text-cyan-300">
                            {item.name}
                          </h3>

                          <div className="flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/10 bg-amber-400/10 px-2.5 py-1.5 text-amber-300">
                            <Star size={13} className="fill-amber-400 text-amber-400" />
                            <span className="text-xs font-bold text-slate-200">
                              {Number(item.avg_rating || 0).toFixed(1)}
                            </span>
                          </div>
                        </div>

                        {item.description && (
                          <p className="mt-2 min-h-10 line-clamp-2 text-sm leading-relaxed text-slate-400">
                            {item.description}
                          </p>
                        )}

                        <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-4">
                          <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Price
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xl font-extrabold text-cyan-300">
                                {formatPrice(item.final_price)}
                              </span>

                              {hasDiscount && (
                                <span className="text-sm text-slate-500 line-through">
                                  {formatPrice(item.price)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Ratings
                            </p>
                            <p className="text-xs font-semibold text-slate-300">
                              {item.rating_count || 0} reviews
                            </p>
                          </div>
                        </div>

                        <div
                          className={`mt-4 flex items-center gap-2 text-xs font-semibold ${
                            isAvailable ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {isAvailable ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <XCircle size={15} />
                          )}
                          {isAvailable
                            ? 'Ready to explore'
                            : 'Currently unavailable'}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* Review CTA */}
            <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[24px] border border-cyan-300/10 bg-gradient-to-r from-[#123a4b] via-[#15334a] to-[#29214c] p-6 shadow-xl shadow-black/10 sm:flex-row sm:p-8">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <PencilLine size={14} />
                  Share your experience
                </div>

                <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                  Tried something from this shop?
                </h3>

                <p className="mt-2 text-sm text-slate-300">
                  Help other students discover great food with your review.
                </p>
              </div>

              <button
                onClick={() => navigate('/reviews/new')}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                Write a Review
                <ChevronRight size={17} />
              </button>
            </div>
          </section>
        )}

        {/* Reviews */}
        {activeTab === 'reviews' && (
          <section className="mt-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  Student Reviews
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Real experiences shared by the campus community.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-violet-400/15 bg-violet-400/10 px-3 py-2 text-xs font-semibold text-violet-300 sm:flex">
                <MessageCircle size={14} />
                Community feedback
              </div>
            </div>

            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageCircle}
                title="No Reviews Yet"
                description="Be the first to share your experience with this shop and help other students."
              />
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const reviewImages =
                    review.image_urls ||
                    (review.image_url ? [review.image_url] : [])

                  return (
                    <article
                      key={review.id}
                      className="rounded-[24px] border border-white/[0.08] bg-[#111e30] p-5 shadow-lg shadow-black/10 transition hover:border-cyan-400/15 sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 text-lg font-extrabold text-cyan-300">
                            {(review.reviewer_name || 'A')
                              .trim()
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <h4 className="truncate font-bold text-white">
                              {review.reviewer_name || 'Anonymous'}
                            </h4>

                            {review.food_item_name && (
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                <Utensils size={12} className="text-cyan-400" />
                                {review.food_item_name}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-400/10 bg-amber-400/10 px-3 py-2">
                          <Star size={15} className="fill-amber-400 text-amber-400" />
                          <span className="text-sm font-extrabold text-slate-200">
                            {review.rating}/5
                          </span>
                        </div>
                      </div>

                      {review.body && (
                        <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-300">
                          {review.body}
                        </p>
                      )}

                      {reviewImages.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-3">
                          {reviewImages.map((imageUrl, index) => (
                            <img
                              key={`${review.id}-${index}`}
                              src={getImageUrl(imageUrl)}
                              alt={`Review image ${index + 1}`}
                              loading="lazy"
                              className="h-24 w-28 rounded-xl border border-white/10 object-cover sm:h-28 sm:w-36"
                            />
                          ))}
                        </div>
                      )}

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                        <span className="text-xs font-medium text-slate-500">
                          {formatDate(review.created_at)}
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                          <MessageCircle size={14} className="text-cyan-400" />
                          {review.like_count || 0} likes
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            <div className="mt-8 text-center">
              <button
                onClick={() => navigate('/reviews/new')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <PencilLine size={17} />
                Write a Review
              </button>
            </div>
          </section>
        )}

        {/* Bottom Navigation */}
        <div className="mt-12 flex justify-center border-t border-white/[0.08] pt-6">
          <button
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
