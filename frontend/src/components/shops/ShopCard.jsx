import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  Clock,
  Store,
  RefreshCw,
  Star,
  Sparkles,
  Heart,
  ChevronRight,
  MessageCircle,
  UtensilsCrossed,
  Tag,
  ArrowUpRight,
} from 'lucide-react'
import { getImageUrl } from '../../utils/imageUrl'

export default function ShopCard({
  shop,
  isFavorite = false,
  onToggleFavorite,
  favoriteLoading = false,
  canFavorite = false,
  viewMode = 'grid',
}) {
  const navigate = useNavigate()
  const [imageFailed, setImageFailed] = useState(false)

  const logoSrc = getImageUrl(shop.logo_url)
  const reviewCount = Number(shop.review_count || 0)
  const itemCount = Number(shop.item_count || 0)
  const discountedCount = Number(shop.discounted_count || 0)
  const avgRating = Number(shop.avg_rating || 0)
  const isList = viewMode === 'list'

  const handleOpenShop = () => {
    navigate(`/shops/${shop.id}`)
  }

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-[#18263c] via-[#142237] to-[#111c2e] shadow-lg shadow-black/15 transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/40 hover:shadow-2xl hover:shadow-teal-950/25 ${
        isList ? 'flex flex-col sm:flex-row' : 'flex flex-col'
      }`}
    >
      {/* Image Banner */}
      <div
        onClick={handleOpenShop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleOpenShop()
          }
        }}
        className={`relative cursor-pointer overflow-hidden bg-gradient-to-br from-[#1b334b] via-[#14253b] to-[#101c2f] ${
          isList ? 'h-52 shrink-0 sm:h-auto sm:w-72' : 'h-52 sm:h-56'
        }`}
      >
        {logoSrc && !imageFailed ? (
          <img
            src={logoSrc}
            alt={shop.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300 shadow-lg shadow-teal-950/20 transition duration-300 group-hover:scale-105">
              <Store size={32} strokeWidth={1.6} />
            </div>
            <span className="text-xs font-semibold tracking-wide text-teal-200/70">
              CampusBite Shop
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081220] via-[#081220]/30 to-black/20" />

        {/* Top Badges */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-[#0b1424]/85 px-2.5 py-1 text-[11px] font-bold text-teal-200 shadow-md backdrop-blur-md">
              <Sparkles size={12} className="text-teal-300" />
              Campus Shop
            </span>

            {discountedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/90 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md backdrop-blur-md">
                <Tag size={11} />
                {discountedCount} {discountedCount === 1 ? 'Deal' : 'Deals'}
              </span>
            )}
          </div>

          {canFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onToggleFavorite?.(shop.id)
              }}
              disabled={favoriteLoading}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={
                isFavorite ? 'Remove from favorites' : 'Add to favorites'
              }
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition duration-200 hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 ${
                isFavorite
                  ? 'border-rose-400/40 bg-rose-500/20 text-rose-400'
                  : 'border-white/15 bg-[#0b1424]/85 text-slate-300 hover:border-rose-400/35 hover:text-rose-300'
              }`}
            >
              {favoriteLoading ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <Heart
                  size={16}
                  className={isFavorite ? 'fill-rose-400 text-rose-400' : ''}
                />
              )}
            </button>
          )}
        </div>

        {/* Bottom Overlay Title + Rating Pill */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="line-clamp-1 text-xl font-extrabold tracking-tight text-white drop-shadow-md transition-colors group-hover:text-teal-200">
              {shop.name}
            </h3>
          </div>

          {avgRating > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300/25 bg-[#0b1424]/90 px-2.5 py-1 text-xs font-extrabold text-amber-300 shadow-md backdrop-blur-md">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {avgRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <p className="line-clamp-2 min-h-[44px] text-sm leading-6 text-slate-300/85">
            {shop.description ||
              'Discover fresh campus meals, snacks, and beverages crafted for students.'}
          </p>

          <div
            className={`mt-4 grid gap-2.5 border-t border-slate-700/60 pt-4 ${
              isList ? 'sm:grid-cols-3' : 'grid-cols-1'
            }`}
          >
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-400/10 text-teal-300">
                <MapPin size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Location
                </p>
                <p className="line-clamp-1 text-xs font-semibold text-slate-200">
                  {shop.location || 'Location not provided'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                <Clock size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Opening Hours
                </p>
                <p className="line-clamp-1 text-xs font-semibold text-slate-200">
                  {shop.opening_hours || 'Hours not listed'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.025] px-3 py-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300">
                  <MessageCircle size={15} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Reviews
                  </p>
                  <p className="text-xs font-semibold text-slate-200">
                    {reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'}
                  </p>
                </div>
              </div>

              {itemCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/15 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-bold text-cyan-300">
                  <UtensilsCrossed size={11} />
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenShop}
          className="mt-5 flex w-full items-center justify-between rounded-xl border border-teal-400/25 bg-teal-400/10 px-4 py-3 text-sm font-bold text-teal-200 transition duration-200 hover:border-teal-400/50 hover:bg-gradient-to-r hover:from-teal-500 hover:to-cyan-500 hover:text-[#071421]"
        >
          <span className="flex items-center gap-2">
            Explore Menu & Reviews
            <ArrowUpRight size={16} />
          </span>
          <ChevronRight
            size={17}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>
      </div>
    </article>
  )
}
