import { useEffect, useMemo, useState } from 'react'
import {
  UtensilsCrossed,
  Star,
  CheckCircle2,
  XCircle,
  Search,
  X,
  Heart,
  RefreshCw,
  Tag,
  SlidersHorizontal,
  ArrowUpDown,
  Utensils,
  PencilLine,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import { getImageUrl } from '../../utils/imageUrl'

function formatPrice(price) {
  return `৳${Number(price || 0).toFixed(2)}`
}

function FoodItemCard({
  item,
  canFavorite,
  isFavorite,
  favoriteLoading,
  onToggleFavorite,
  onSelect,
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const hasDiscount = Number(item.discount_percent) > 0
  const isAvailable = Number(item.is_available) === 1
  const imageSrc = getImageUrl(item.image_url)

  return (
    <article
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(item)
        }
      }}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-gradient-to-b from-[#152338] to-[#111c2e] shadow-lg shadow-black/15 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-xl hover:shadow-cyan-950/20"
    >
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-[#173449] via-[#152840] to-[#26204b] sm:h-56">
        {imageSrc && !imageFailed ? (
          <img
            src={imageSrc}
            alt={item.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-300/70">
              <UtensilsCrossed size={30} />
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              No image added
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091423]/75 via-transparent to-black/20" />

        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {hasDiscount && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/25 bg-rose-500/90 px-3 py-1 text-xs font-extrabold text-white shadow-lg">
                <Tag size={11} />
                {Number(item.discount_percent)}% OFF
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFavorite?.(item.id)
                }}
                disabled={favoriteLoading}
                title={
                  isFavorite ? 'Remove from favorites' : 'Save dish to favorites'
                }
                aria-label={
                  isFavorite ? 'Remove from favorites' : 'Save dish to favorites'
                }
                className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isFavorite
                    ? 'border-rose-400/40 bg-rose-500/25 text-rose-400'
                    : 'border-white/15 bg-[#0b1424]/85 text-slate-300 hover:border-rose-400/40 hover:text-rose-300'
                }`}
              >
                {favoriteLoading ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Heart
                    size={15}
                    className={isFavorite ? 'fill-rose-400 text-rose-400' : ''}
                  />
                )}
              </button>
            )}

            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md ${
                isAvailable
                  ? 'border-emerald-300/25 bg-emerald-500/85 text-white'
                  : 'border-slate-300/15 bg-slate-950/85 text-slate-300'
              }`}
            >
              {isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/20 bg-[#0b1424]/85 px-2.5 py-1 text-xs font-bold text-amber-300 backdrop-blur-md">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            {Number(item.avg_rating || 0).toFixed(1)}
            <span className="text-[11px] font-medium text-slate-400">
              ({item.rating_count || 0})
            </span>
          </span>

          <span className="rounded-lg bg-[#0b1424]/75 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 opacity-0 backdrop-blur-md transition group-hover:opacity-100">
            Quick view
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="line-clamp-1 text-lg font-extrabold leading-snug text-white transition-colors group-hover:text-cyan-300">
            {item.name}
          </h3>

          <p className="mt-2 min-h-[42px] line-clamp-2 text-sm leading-relaxed text-slate-400">
            {item.description || 'Freshly prepared item from this campus shop.'}
          </p>
        </div>

        <div>
          <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-4">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Price
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-black text-cyan-300">
                  {formatPrice(item.final_price)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-500 line-through">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                isAvailable ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              {isAvailable ? (
                <CheckCircle2 size={15} />
              ) : (
                <XCircle size={15} />
              )}
              {isAvailable ? 'Ready now' : 'Out of stock'}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function FoodQuickViewModal({
  item,
  shopName,
  canFavorite,
  isFavorite,
  favoriteLoading,
  onToggleFavorite,
  onClose,
  onWriteReview,
}) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!item) return null

  const imageSrc = getImageUrl(item.image_url)
  const hasDiscount = Number(item.discount_percent) > 0
  const isAvailable = Number(item.is_available) === 1
  const savings = Math.max(0, Number(item.price || 0) - Number(item.final_price || 0))

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl overflow-hidden rounded-[28px] border border-white/15 bg-[#122034] shadow-2xl shadow-black/50"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close item preview"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0b1424]/90 text-slate-200 backdrop-blur transition hover:border-cyan-400/40 hover:text-cyan-300"
        >
          <X size={18} />
        </button>

        <div className="relative h-64 bg-gradient-to-br from-[#173449] to-[#29214f] sm:h-72">
          {imageSrc && !imageFailed ? (
            <img
              src={imageSrc}
              alt={item.name}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <UtensilsCrossed size={58} className="text-cyan-300/50" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#122034] via-transparent to-black/25" />

          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-[#0b1424]/85 px-3 py-1 text-xs font-bold text-cyan-300 backdrop-blur">
              <Sparkles size={12} />
              {shopName}
            </span>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold backdrop-blur ${
                isAvailable
                  ? 'border-emerald-300/25 bg-emerald-500/90 text-white'
                  : 'border-slate-400/20 bg-slate-900/90 text-slate-300'
              }`}
            >
              {isAvailable ? 'Available' : 'Currently Unavailable'}
            </span>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black tracking-tight text-white">
                {item.name}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {Number(item.avg_rating || 0).toFixed(1)} rating
                </span>
                <span>•</span>
                <span>
                  {item.rating_count || 0}{' '}
                  {Number(item.rating_count || 0) === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>

            {canFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite?.(item.id)}
                disabled={favoriteLoading}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  isFavorite
                    ? 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-rose-400/35 hover:text-rose-300'
                }`}
              >
                {favoriteLoading ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Heart
                    size={15}
                    className={isFavorite ? 'fill-rose-400 text-rose-400' : ''}
                  />
                )}
                {isFavorite ? 'Saved' : 'Save'}
              </button>
            )}
          </div>

          <p className="text-sm leading-7 text-slate-300">
            {item.description ||
              'No detailed description has been added for this dish yet.'}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0c1828] p-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Price
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-2xl font-black text-cyan-300">
                  {formatPrice(item.final_price)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-500 line-through">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>
            </div>

            {hasDiscount && (
              <div className="rounded-xl border border-rose-400/20 bg-rose-500/15 px-3.5 py-2 text-right">
                <p className="text-xs font-extrabold text-rose-300">
                  {Number(item.discount_percent)}% OFF
                </p>
                <p className="text-[11px] font-medium text-rose-200/80">
                  Save {formatPrice(savings)}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                onClose()
                onWriteReview?.()
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-5 py-3 text-sm font-extrabold text-[#06202a] shadow-lg shadow-teal-500/15 transition hover:brightness-110"
            >
              <PencilLine size={16} />
              Write a Review
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.08]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ShopMenuSection({
  menu,
  shopName,
  canFavorite = false,
  favoriteFoodIds = new Set(),
  favoriteFoodLoadingIds = new Set(),
  onToggleFavoriteFood,
  onWriteReview,
}) {
  const [search, setSearch] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [selectedItem, setSelectedItem] = useState(null)

  const stats = useMemo(() => {
    const available = menu.filter((i) => Number(i.is_available) === 1).length
    const discounted = menu.filter((i) => Number(i.discount_percent) > 0).length
    const favorited = menu.filter((i) => favoriteFoodIds.has(Number(i.id))).length
    return { available, discounted, favorited }
  }, [menu, favoriteFoodIds])

  const filteredMenu = useMemo(() => {
    const query = search.trim().toLowerCase()

    const list = menu.filter((item) => {
      const matchesQuery =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)

      if (!matchesQuery) return false

      if (availabilityFilter === 'available') {
        return Number(item.is_available) === 1
      }
      if (availabilityFilter === 'discount') {
        return Number(item.discount_percent) > 0
      }
      if (availabilityFilter === 'favorites') {
        return favoriteFoodIds.has(Number(item.id))
      }

      return true
    })

    const sorted = [...list]
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.final_price || 0) - Number(b.final_price || 0))
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.final_price || 0) - Number(a.final_price || 0))
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => Number(b.avg_rating || 0) - Number(a.avg_rating || 0))
    }

    return sorted
  }, [menu, search, availabilityFilter, sortBy, favoriteFoodIds])

  const filterOptions = [
    { key: 'all', label: 'All Items', count: menu.length },
    { key: 'available', label: 'Available', count: stats.available },
    { key: 'discount', label: 'Deals', count: stats.discounted },
    ...(canFavorite
      ? [{ key: 'favorites', label: 'Saved', count: stats.favorited }]
      : []),
  ]

  const hasActiveFilter = search.trim() !== '' || availabilityFilter !== 'all' || sortBy !== 'featured'

  return (
    <section className="mt-7 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-white">Our Menu</h3>
          <p className="mt-1 text-sm text-slate-400">
            Showing {filteredMenu.length} of {menu.length} food{' '}
            {menu.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-teal-400/15 bg-teal-400/10 px-3.5 py-2 text-xs font-semibold text-teal-300 sm:flex">
          <Utensils size={14} />
          Click any dish for quick details
        </div>
      </div>

      {menu.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#111e30]/90 p-4 shadow-lg shadow-black/10">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes in this menu..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#0c1727] py-2.5 pl-10 pr-10 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear menu search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown size={15} className="shrink-0 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort menu items"
                className="w-full rounded-xl border border-slate-700/80 bg-[#0c1727] px-3.5 py-2.5 text-sm font-medium text-slate-200 outline-none transition focus:border-cyan-400 md:w-48"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Top Rated</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => {
                const active = availabilityFilter === option.key
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setAvailabilityFilter(option.key)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/15 hover:text-slate-200'
                    }`}
                  >
                    {option.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-cyan-400/20 text-cyan-200'
                          : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {option.count}
                    </span>
                  </button>
                )
              })}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setAvailabilityFilter('all')
                  setSortBy('featured')
                }}
                className="text-xs font-semibold text-cyan-300 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      )}

      {menu.length === 0 ? (
        <div className="rounded-[24px] border border-white/[0.08] bg-[#111e30]/90 px-6 py-14 text-center shadow-lg">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-500/10">
            <UtensilsCrossed size={34} className="text-cyan-400" />
          </div>
          <h3 className="text-xl font-bold text-white">No Menu Items Yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            This shop has not added any food items yet. Please check back later.
          </p>
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-white/15 bg-[#111e30]/70 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
            <SlidersHorizontal size={28} />
          </div>
          <h3 className="text-lg font-bold text-white">
            No matching dishes found
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
            Try clearing your search or switching menu filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setAvailabilityFilter('all')
              setSortBy('featured')
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400/20"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredMenu.map((item) => (
            <FoodItemCard
              key={item.id}
              item={item}
              canFavorite={canFavorite}
              isFavorite={favoriteFoodIds.has(Number(item.id))}
              favoriteLoading={favoriteFoodLoadingIds.has(Number(item.id))}
              onToggleFavorite={onToggleFavoriteFood}
              onSelect={setSelectedItem}
            />
          ))}
        </div>
      )}

      {/* Review CTA */}
      <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[24px] border border-cyan-300/15 bg-gradient-to-r from-[#123a4b] via-[#15334a] to-[#29214c] p-6 shadow-xl shadow-black/15 sm:flex-row sm:p-8">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <PencilLine size={14} />
            Share your experience
          </div>
          <h3 className="text-xl font-extrabold text-white sm:text-2xl">
            Tried something from {shopName}?
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            Help other students discover great food with your honest review.
          </p>
        </div>

        <button
          type="button"
          onClick={onWriteReview}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3.5 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          Write a Review
          <ChevronRight size={17} />
        </button>
      </div>

      <FoodQuickViewModal
        key={selectedItem?.id || 'none'}
        item={selectedItem}
        shopName={shopName}
        canFavorite={canFavorite}
        isFavorite={
          selectedItem ? favoriteFoodIds.has(Number(selectedItem.id)) : false
        }
        favoriteLoading={
          selectedItem
            ? favoriteFoodLoadingIds.has(Number(selectedItem.id))
            : false
        }
        onToggleFavorite={onToggleFavoriteFood}
        onClose={() => setSelectedItem(null)}
        onWriteReview={onWriteReview}
      />
    </section>
  )
}
