import { useEffect, useMemo, useState } from 'react'
import {
  Star,
  MessageCircle,
  Utensils,
  PencilLine,
  ThumbsUp,
  X,
  ZoomIn,
  ArrowUpDown,
} from 'lucide-react'
import { getImageUrl } from '../../utils/imageUrl'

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

function ImageLightbox({ imageUrl, onClose }) {
  useEffect(() => {
    if (!imageUrl) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [imageUrl, onClose])

  if (!imageUrl) return null

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Review image preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0b1424]/90 text-white transition hover:border-cyan-400 hover:text-cyan-300"
      >
        <X size={20} />
      </button>

      <img
        src={imageUrl}
        alt="Review full preview"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
      />
    </div>
  )
}

export default function ShopReviewsSection({ reviews, onWriteReview }) {
  const [ratingFilter, setRatingFilter] = useState('all')
  const [sortBy, setSortBy] = useState('recent')
  const [lightboxImage, setLightboxImage] = useState('')

  const summary = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    let totalScore = 0

    for (const review of reviews) {
      const r = Math.min(5, Math.max(1, Math.round(Number(review.rating || 0))))
      counts[r] += 1
      totalScore += Number(review.rating || 0)
    }

    const average = reviews.length > 0 ? totalScore / reviews.length : 0
    return { counts, average }
  }, [reviews])

  const filteredReviews = useMemo(() => {
    const base =
      ratingFilter === 'all'
        ? reviews
        : reviews.filter(
            (review) => Math.round(Number(review.rating || 0)) === Number(ratingFilter)
          )

    const sorted = [...base]
    if (sortBy === 'highest') {
      sorted.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    } else if (sortBy === 'liked') {
      sorted.sort((a, b) => Number(b.like_count || 0) - Number(a.like_count || 0))
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      )
    }

    return sorted
  }, [reviews, ratingFilter, sortBy])

  return (
    <section className="mt-7 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-white">Student Reviews</h3>
          <p className="mt-1 text-sm text-slate-400">
            Real experiences shared by the campus community.
          </p>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-semibold text-violet-300 sm:flex">
          <MessageCircle size={14} />
          Community feedback
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-[24px] border border-white/[0.08] bg-[#111e30]/90 px-6 py-14 text-center shadow-lg">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-400/10 to-cyan-400/10">
            <MessageCircle size={34} className="text-violet-300" />
          </div>
          <h3 className="text-xl font-bold text-white">No Reviews Yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            Be the first to share your experience with this shop and help other
            students.
          </p>
        </div>
      ) : (
        <>
          {/* Rating Summary Card */}
          <div className="grid gap-6 rounded-[26px] border border-white/[0.08] bg-gradient-to-br from-[#142338] to-[#101c2d] p-5 shadow-xl shadow-black/15 sm:p-7 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#0c1727] p-5 text-center">
              <span className="text-4xl font-black tracking-tight text-white">
                {summary.average.toFixed(1)}
              </span>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={
                      star <= Math.round(summary.average)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600'
                    }
                  />
                ))}
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-400">
                Based on {reviews.length}{' '}
                {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            <div className="flex flex-col justify-center space-y-2.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.counts[star]
                const percent =
                  reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0

                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      setRatingFilter((prev) =>
                        prev === String(star) ? 'all' : String(star)
                      )
                    }
                    className={`flex items-center gap-3 rounded-lg px-2 py-1 text-left transition hover:bg-white/[0.04] ${
                      ratingFilter === String(star) ? 'bg-white/[0.06]' : ''
                    }`}
                  >
                    <span className="flex w-10 shrink-0 items-center gap-1 text-xs font-bold text-slate-300">
                      {star}
                      <Star
                        size={12}
                        className="fill-amber-400 text-amber-400"
                      />
                    </span>

                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-teal-400 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <span className="w-12 shrink-0 text-right text-xs font-semibold text-slate-400">
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter & Sort Toolbar */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111e30]/90 p-3.5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {['all', '5', '4', '3', '2', '1'].map((key) => {
                const active = ratingFilter === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRatingFilter(key)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-violet-400/40 bg-violet-500/20 text-violet-200'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {key === 'all' ? (
                      'All Ratings'
                    ) : (
                      <>
                        {key}
                        <Star
                          size={11}
                          className="fill-amber-400 text-amber-400"
                        />
                      </>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown size={15} className="shrink-0 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort reviews"
                className="rounded-xl border border-slate-700/80 bg-[#0c1727] px-3 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-violet-400"
              >
                <option value="recent">Most Recent</option>
                <option value="highest">Highest Rated</option>
                <option value="liked">Most Liked</option>
              </select>
            </div>
          </div>

          {/* Review List */}
          {filteredReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#111e30]/70 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-300">
                No {ratingFilter}-star reviews yet.
              </p>
              <button
                type="button"
                onClick={() => setRatingFilter('all')}
                className="mt-3 text-xs font-bold text-violet-300 hover:underline"
              >
                Show all {reviews.length} reviews
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => {
                const reviewImages =
                  review.image_urls ||
                  (review.image_url ? [review.image_url] : [])

                return (
                  <article
                    key={review.id}
                    className="rounded-[24px] border border-white/[0.08] bg-[#111e30] p-5 shadow-lg shadow-black/10 transition hover:border-cyan-400/20 sm:p-7"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 text-lg font-extrabold text-cyan-300">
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
                            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/15 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                              <Utensils size={11} className="text-cyan-300" />
                              {review.food_item_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-400/15 bg-amber-400/10 px-3 py-2">
                        <Star
                          size={15}
                          className="fill-amber-400 text-amber-400"
                        />
                        <span className="text-sm font-extrabold text-slate-100">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>

                    {review.body && (
                      <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300">
                        {review.body}
                      </p>
                    )}

                    {reviewImages.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-3">
                        {reviewImages.map((imageUrl, index) => {
                          const resolved = getImageUrl(imageUrl)
                          return (
                            <button
                              key={`${review.id}-${index}`}
                              type="button"
                              onClick={() => setLightboxImage(resolved)}
                              className="group/img relative overflow-hidden rounded-xl border border-white/10"
                              title="View full image"
                            >
                              <img
                                src={resolved}
                                alt={`Review image ${index + 1}`}
                                loading="lazy"
                                className="h-24 w-28 object-cover transition duration-300 group-hover/img:scale-105 sm:h-28 sm:w-36"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover/img:opacity-100">
                                <ZoomIn size={18} className="text-white" />
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                      <span className="text-xs font-medium text-slate-500">
                        {formatDate(review.created_at)}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.03] px-2.5 py-1 text-xs font-semibold text-slate-400">
                        <ThumbsUp size={13} className="text-cyan-400" />
                        {review.like_count || 0}{' '}
                        {Number(review.like_count || 0) === 1 ? 'like' : 'likes'}
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={onWriteReview}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-7 py-3.5 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          <PencilLine size={17} />
          Write a Review
        </button>
      </div>

      <ImageLightbox
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage('')}
      />
    </section>
  )
}
