
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Star,
  Send,
  LoaderCircle,
  MessageCircle,
  Store,
  Utensils,
  ImagePlus,
  X,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'
import api from '../api/axios'

export default function CreateReview() {
  const navigate = useNavigate()

  const [shops, setShops] = useState([])
  const [foods, setFoods] = useState([])
  const [shop, setShop] = useState('')
  const [food, setFood] = useState('')
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [review, setReview] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [images, setImages] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [loadingShops, setLoadingShops] = useState(true)
  const [loadingFoods, setLoadingFoods] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const previews = images.map((file) => URL.createObjectURL(file))
    setImagePreviews(previews)

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [images])

  useEffect(() => {
    const loadShops = async () => {
      try {
        const response = await api.get('/shops')
        setShops(response.data.shops || [])
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load shops')
      } finally {
        setLoadingShops(false)
      }
    }

    loadShops()
  }, [])

  useEffect(() => {
    if (!shop) {
      setFoods([])
      setFood('')
      return
    }

    let cancelled = false

    const loadFoods = async () => {
      setLoadingFoods(true)
      setFood('')

      try {
        const response = await api.get(
          `/food-items?shop_id=${shop}&limit=100`
        )

        if (!cancelled) {
          setFoods(response.data.foodItems || [])
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message || 'Unable to load food items'
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingFoods(false)
        }
      }
    }

    loadFoods()

    return () => {
      cancelled = true
    }
  }, [shop])

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])

    if (selectedFiles.length > 3) {
      toast.error('You can select a maximum of 3 images')
      e.target.value = ''
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPG, JPEG, PNG and WEBP images are allowed')
        e.target.value = ''
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Each image must be 5 MB or smaller')
        e.target.value = ''
        return
      }
    }

    setImages(selectedFiles)
    e.target.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!shop) {
      toast.error('Please select a shop')
      return
    }

    if (!food) {
      toast.error('Please select a food item')
      return
    }

    if (!rating) {
      toast.error('Please give a star rating')
      return
    }

    if (!review.trim()) {
      toast.error('Please write your review')
      return
    }

    setSubmitting(true)

    try {
      const formData = new FormData()

      formData.append('food_item_id', String(Number(food)))
      formData.append('rating', String(rating))
      formData.append('body', review.trim())
      formData.append('is_anonymous', anonymous ? '1' : '0')

      images.forEach((file) => {
        formData.append('images', file)
      })

      await api.post('/reviews', formData)

      toast.success('Review submitted successfully!')
      navigate(`/shops/${shop}`)
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to submit review'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/15 disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="group inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-teal-400/40 hover:bg-slate-800 hover:text-teal-300"
      >
        <ArrowLeft size={17} className="transition group-hover:-translate-x-1" />
        Back
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-gradient-to-br from-slate-950 via-teal-950/60 to-slate-900 p-6 shadow-2xl shadow-black/20 sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-teal-300">
            <Sparkles size={14} />
            Share your experience
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Write a Review
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Your honest feedback helps students discover better food and
            supports the CampusBite community.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/60 px-3.5 py-2.5 text-xs font-medium text-slate-300">
              <Star size={15} className="fill-yellow-400 text-yellow-400" />
              Rate your food
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/60 px-3.5 py-2.5 text-xs font-medium text-slate-300">
              <ImagePlus size={15} className="text-cyan-400" />
              Add food photos
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/60 px-3.5 py-2.5 text-xs font-medium text-slate-300">
              <ShieldCheck size={15} className="text-violet-400" />
              Anonymous option
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-900/90 shadow-xl shadow-black/20">
        <div className="border-b border-slate-700/70 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/20 to-cyan-400/10 text-teal-300">
              <MessageCircle size={21} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Review Details
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Fields marked with * are required
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-200">
                <Store size={16} className="text-teal-400" />
                Select Shop <span className="text-rose-400">*</span>
              </label>

              <select
                value={shop}
                onChange={(e) => setShop(e.target.value)}
                disabled={loadingShops}
                className={inputClass}
              >
                <option value="">
                  {loadingShops ? 'Loading shops...' : 'Choose a shop'}
                </option>

                {shops.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              {!loadingShops && shops.length === 0 && (
                <p className="mt-2 text-xs text-rose-300">
                  No shops are currently available.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-200">
                <Utensils size={16} className="text-cyan-400" />
                Select Food <span className="text-rose-400">*</span>
              </label>

              <select
                value={food}
                onChange={(e) => setFood(e.target.value)}
                disabled={!shop || loadingFoods}
                className={inputClass}
              >
                <option value="">
                  {!shop
                    ? 'Select a shop first'
                    : loadingFoods
                      ? 'Loading food items...'
                      : 'Choose a food item'}
                </option>

                {foods.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={Number(item.is_available) !== 1}
                  >
                    {item.name}
                    {Number(item.is_available) !== 1
                      ? ' (Unavailable)'
                      : ''}
                  </option>
                ))}
              </select>

              {shop && !loadingFoods && foods.length === 0 && (
                <p className="mt-2 text-xs text-slate-400">
                  This shop has no food items yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/50 p-5 sm:p-6">
            <label className="mb-4 block text-sm font-bold text-slate-200">
              Your Rating <span className="text-rose-400">*</span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`Rate ${value} out of 5`}
                  aria-pressed={rating === value}
                  onMouseEnter={() => setHoverRating(value)}
                  onMouseLeave={() => setHoverRating(0)}
                  onFocus={() => setHoverRating(value)}
                  onBlur={() => setHoverRating(0)}
                  onClick={() => setRating(value)}
                  className="rounded-xl p-1 transition duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-yellow-400/40"
                >
                  <Star
                    size={34}
                    className={
                      value <= (hoverRating || rating)
                        ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.2)]'
                        : 'text-slate-600'
                    }
                  />
                </button>
              ))}

              <span className="ml-2 text-sm font-bold text-yellow-300">
                {rating ? `${rating} / 5` : 'Select rating'}
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Tap a star to rate your food experience.
            </p>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label className="text-sm font-bold text-slate-200">
                Write Your Review <span className="text-rose-400">*</span>
              </label>
              <span className="text-xs font-medium text-slate-500">
                {review.length}/1000
              </span>
            </div>

            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={6}
              maxLength={1000}
              placeholder="How was the food? Share your experience with the community..."
              className={`${inputClass} min-h-36 resize-y leading-7`}
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Be honest, helpful and respectful.
              </p>
              <span className="text-xs text-slate-500">
                Maximum 1000 characters
              </span>
            </div>
          </div>

          <div>
            <div className="mb-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-200">
                <ImagePlus size={17} className="text-cyan-400" />
                Food Photos
                <span className="font-normal text-slate-500">
                  (Optional · Maximum 3)
                </span>
              </label>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-slate-950/60 px-5 py-8 text-center transition hover:border-teal-400/60 hover:bg-teal-400/5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                <ImagePlus size={23} />
              </div>

              <p className="text-sm font-bold text-slate-200">
                Click to upload food photos
              </p>
              <p className="mt-2 text-xs text-slate-500">
                JPG, JPEG, PNG or WEBP · Maximum 5 MB per image
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>

            {imagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {imagePreviews.map((preview, index) => (
                  <div
                    key={preview}
                    className="group relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-950"
                  >
                    <img
                      src={preview}
                      alt={`Review preview ${index + 1}`}
                      className="h-36 w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent px-3 pb-3 pt-7">
                      <span className="text-xs font-semibold text-white">
                        Photo {index + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setImages((current) =>
                            current.filter(
                              (_, imageIndex) => imageIndex !== index
                            )
                          )
                        }
                        aria-label={`Remove photo ${index + 1}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/90 text-white transition hover:bg-rose-500"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-violet-400/20 bg-violet-400/5 p-4 transition hover:border-violet-400/40 hover:bg-violet-400/10 sm:p-5">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-violet-500"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-slate-100">
                  Post anonymously
                </p>
                <span className="rounded-full bg-violet-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                  Private identity
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-6 text-slate-400">
                Your name and profile photo will not be shown with this
                review.
              </p>
            </div>

            <ShieldCheck size={20} className="shrink-0 text-violet-300" />
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-700/70 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate('/')}
              disabled={submitting}
              className="rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3.5 text-sm font-bold text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingShops || loadingFoods}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/15 transition hover:-translate-y-0.5 hover:from-teal-400 hover:to-cyan-400 hover:shadow-teal-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Submit Review
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
            <CheckCircle2 size={14} className="text-teal-400" />
            Your feedback helps improve the CampusBite community.
          </div>
        </form>
      </div>
    </div>
  )
}
