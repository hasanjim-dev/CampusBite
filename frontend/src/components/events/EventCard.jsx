import { useState } from 'react'
import {
  CalendarDays,
  MapPin,
  Clock,
  ArrowRight,
  Pencil,
  Trash2,
  Sparkles,
  Store,
  UtensilsCrossed,
} from 'lucide-react'
import { getImageUrl } from '../../utils/imageUrl'
import {
  formatDuration,
  formatEventDate,
  formatEventTime,
  getEventStatus,
  parseDateParts,
} from './eventUtils'

const statusBadgeStyles = {
  live: 'border-emerald-300/35 bg-emerald-500/20 text-emerald-200',
  today: 'border-teal-300/35 bg-teal-500/20 text-teal-200',
  upcoming: 'border-cyan-300/25 bg-[#0b1526]/85 text-cyan-200',
  past: 'border-slate-500/30 bg-slate-900/85 text-slate-400',
}

export default function EventCard({
  event,
  isAdmin = false,
  onEdit,
  onDelete,
  onView,
  viewMode = 'grid',
  isPreview = false,
}) {
  const [imageFailed, setImageFailed] = useState(false)

  const dateParts = parseDateParts(event.event_date)
  const status = getEventStatus(event)
  const duration = formatDuration(event.start_time, event.end_time)
  const imageSrc = event.previewUrl || getImageUrl(event.image_url)
  const shopCount = Number(
    event.participant_shop_count ?? event.shop_count ?? 0
  )
  const foodCount = Number(
    event.participant_food_item_count ?? event.food_item_count ?? 0
  )
  const isList = viewMode === 'list'

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-[#162338] via-[#121e31] to-[#0f1929] shadow-lg shadow-black/15 transition-all duration-300 ${
        isPreview
          ? ''
          : 'hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-2xl hover:shadow-cyan-950/25'
      } ${isList ? 'flex flex-col sm:flex-row' : 'flex flex-col'}`}
    >
      {/* Image Cover */}
      <div
        onClick={() => !isPreview && onView?.(event)}
        role={isPreview ? undefined : 'button'}
        tabIndex={isPreview ? undefined : 0}
        onKeyDown={(e) => {
          if (!isPreview && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onView?.(event)
          }
        }}
        className={`relative overflow-hidden bg-slate-800 ${
          isPreview ? '' : 'cursor-pointer'
        } ${isList ? 'h-56 shrink-0 sm:h-auto sm:w-72' : 'h-56'}`}
      >
        {imageSrc && !imageFailed ? (
          <img
            src={imageSrc}
            alt={event.name || 'Event cover'}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#193048] via-[#132237] to-[#1e1e40] p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              <CalendarDays size={32} />
            </div>
            <span className="mt-3 text-xs font-semibold tracking-wide text-cyan-200/70">
              CampusBite Event
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081220] via-[#081220]/20 to-black/25" />

        {/* Top Badges */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b1424]/80 px-3 py-1 text-[11px] font-bold text-cyan-200 shadow-lg backdrop-blur-md">
            <Sparkles size={12} />
            Campus Event
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-lg backdrop-blur-md ${
              statusBadgeStyles[status.key] || statusBadgeStyles.upcoming
            }`}
          >
            {(status.key === 'live' || status.key === 'today') && (
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            )}
            {status.label}
          </span>
        </div>

        {/* Date Tile & Shop Counter */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
          <div className="flex min-w-[64px] flex-col items-center rounded-2xl border border-white/15 bg-[#091220]/90 px-3 py-2 text-center shadow-xl backdrop-blur-xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
              {dateParts
                ? dateParts.dateObj.toLocaleDateString('en-US', {
                    month: 'short',
                  })
                : 'DATE'}
            </p>
            <p className="text-xl font-black leading-tight text-white">
              {dateParts ? dateParts.day : '--'}
            </p>
          </div>

          {(shopCount > 0 || foodCount > 0) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {shopCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#091220]/85 px-2.5 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-md">
                  <Store size={11} className="text-teal-300" />
                  {shopCount} {shopCount === 1 ? 'Shop' : 'Shops'}
                </span>
              )}
              {foodCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#091220]/85 px-2.5 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-md">
                  <UtensilsCrossed size={11} className="text-cyan-300" />
                  {foodCount}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-white transition-colors group-hover:text-cyan-300">
            {event.name || 'Untitled Campus Event'}
          </h3>

          <p className="mt-2.5 line-clamp-2 min-h-[42px] text-sm leading-relaxed text-slate-400">
            {event.description || 'Join us for this exciting campus event.'}
          </p>

          <div
            className={`mt-4 grid gap-2.5 border-t border-slate-700/60 pt-4 ${
              isList ? 'sm:grid-cols-3' : 'grid-cols-1'
            }`}
          >
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2 text-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400">
                <CalendarDays size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Date
                </p>
                <p className="truncate text-xs font-semibold text-slate-200">
                  {formatEventDate(event.event_date)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2 text-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-400/10 text-violet-400">
                <Clock size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Time {duration ? `(${duration})` : ''}
                </p>
                <p className="truncate text-xs font-semibold text-slate-200">
                  {event.start_time
                    ? `${formatEventTime(event.start_time)}${
                        event.end_time
                          ? ` – ${formatEventTime(event.end_time)}`
                          : ''
                      }`
                    : 'Time not specified'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2 text-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                <MapPin size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Location
                </p>
                <p className="truncate text-xs font-semibold text-slate-200">
                  {event.location || 'Location not specified'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {isAdmin && !isPreview && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onEdit?.(event)}
                className="flex items-center justify-center gap-2 rounded-xl border border-blue-400/25 bg-blue-500/10 py-2.5 text-xs font-bold text-blue-300 transition hover:border-blue-400/45 hover:bg-blue-500/20"
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete?.(event)}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-300 transition hover:border-rose-400/45 hover:bg-rose-500/20"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}

          {!isPreview && (
            <button
              type="button"
              onClick={() => onView?.(event)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-3 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/20 transition hover:brightness-110"
            >
              Explore Event
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
