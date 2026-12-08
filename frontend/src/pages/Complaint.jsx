import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Upload,
  X,
  FileText,
  ShieldCheck,
  LoaderCircle,
  Send,
  Store,
  MessageSquare,
  ClipboardList,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  Paperclip,
  EyeOff,
  Sparkles,
} from 'lucide-react'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '')

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_FILES = 3

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

const inputClass =
  'w-full rounded-2xl border border-slate-700/80 bg-[#0d1829] px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10'

const labelClass =
  'mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300'

export default function Complaint() {
  const navigate = useNavigate()
  const previewUrlsRef = useRef(new Set())

  const [shops, setShops] = useState([])
  const [categories, setCategories] = useState([])
  const [shopId, setShopId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        const [shopResponse, categoryResponse] = await Promise.all([
          axios.get(`${API_URL}/shops`),
          axios.get(`${API_URL}/complaints/categories`),
        ])

        if (!active) return

        setShops(shopResponse.data.shops || [])
        setCategories(categoryResponse.data.categories || [])
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message ||
              'Failed to load shops and complaint categories.'
          )
        }
      } finally {
        if (active) setLoadingData(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const urls = previewUrlsRef.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  function processFiles(fileList) {
    const selectedFiles = Array.from(fileList || [])
    if (!selectedFiles.length) return

    if (attachments.length + selectedFiles.length > MAX_FILES) {
      toast.error('You can upload a maximum of 3 attachments.')
      return
    }

    const newAttachments = []

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Unsupported file type.`)
        continue
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: File must be 5 MB or smaller.`)
        continue
      }

      const preview = file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : null
      if (preview) previewUrlsRef.current.add(preview)

      newAttachments.push({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        preview,
      })
    }

    if (newAttachments.length > 0) {
      setAttachments((previous) => [...previous, ...newAttachments])
    }
  }

  function handleFileChange(event) {
    processFiles(event.target.files)
    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    if (attachments.length >= MAX_FILES) return
    processFiles(event.dataTransfer?.files)
  }

  function removeAttachment(id) {
    setAttachments((previous) => {
      const selected = previous.find((item) => item.id === id)
      if (selected?.preview) {
        URL.revokeObjectURL(selected.preview)
        previewUrlsRef.current.delete(selected.preview)
      }
      return previous.filter((item) => item.id !== id)
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!shopId) {
      toast.error('Please select a shop.')
      return
    }

    if (!categoryId) {
      toast.error('Please select a complaint category.')
      return
    }

    if (!description.trim()) {
      toast.error('Please describe your complaint.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      toast.error('Please login to submit a complaint.')
      navigate('/login')
      return
    }

    const formData = new FormData()
    formData.append('shop_id', shopId)
    formData.append('category_id', categoryId)
    formData.append('description', description.trim())
    formData.append('is_anonymous', isAnonymous ? '1' : '0')

    attachments.forEach((item) => {
      formData.append('attachments', item.file)
    })

    try {
      setSubmitting(true)

      const response = await axios.post(`${API_URL}/complaints`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      toast.success(
        response.data.message || 'Complaint submitted successfully!'
      )

      attachments.forEach((item) => {
        if (item.preview) {
          URL.revokeObjectURL(item.preview)
          previewUrlsRef.current.delete(item.preview)
        }
      })

      setAttachments([])
      navigate('/complaints/my')
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to submit complaint. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const selectedShop = useMemo(
    () => shops.find((s) => String(s.id) === String(shopId)),
    [shops, shopId]
  )

  const steps = [
    {
      number: '01',
      title: 'Shop & Category',
      done: Boolean(shopId && categoryId),
      icon: Store,
    },
    {
      number: '02',
      title: 'Describe Issue',
      done: description.trim().length >= 10,
      icon: MessageSquare,
    },
    {
      number: '03',
      title: 'Evidence & Privacy',
      done: Boolean(shopId && categoryId && description.trim()),
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="min-h-screen px-2 py-4 text-slate-100 sm:px-4 lg:px-6">
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#142238] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

          <button
            type="button"
            onClick={() => navigate('/complaints/my')}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-400/10 px-4 py-2.5 text-xs font-bold text-teal-200 transition hover:bg-teal-400/20"
          >
            <ClipboardList size={15} />
            View My Complaints
          </button>
        </div>

        {/* Hero */}
        <section className="relative overflow-hidden rounded-[2rem] border border-slate-700/60 bg-gradient-to-br from-[#192e46] via-[#12243a] to-[#111b30] px-6 py-9 shadow-2xl shadow-black/25 sm:px-10 sm:py-11">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-bold tracking-[0.16em] text-cyan-300">
              <Sparkles size={14} />
              CAMPUSBITE SUPPORT
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Your Voice Matters<span className="text-cyan-400">.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Report an issue with food quality, hygiene, pricing, or service.
              Our moderation team reviews every submission carefully.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-slate-300">
                <ShieldCheck size={15} className="text-teal-400" />
                Reviewed by Admins
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-slate-300">
                <LockKeyhole size={14} className="text-cyan-400" />
                Optional Anonymity
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-8 right-10 hidden h-28 w-28 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-sm lg:flex">
            <ClipboardList
              size={56}
              strokeWidth={1.3}
              className="text-cyan-300"
            />
          </div>
        </section>

        {/* Live Step Indicators */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className={`flex items-center gap-3 rounded-2xl border p-4 shadow-lg shadow-black/10 transition ${
                  step.done
                    ? 'border-teal-400/35 bg-[#15293f]'
                    : 'border-slate-700/70 bg-[#142238]'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                    step.done
                      ? 'bg-teal-400/20 text-teal-300'
                      : 'bg-cyan-400/10 text-cyan-400'
                  }`}
                >
                  {step.done ? <CheckCircle2 size={20} /> : <Icon size={20} />}
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-widest text-cyan-400">
                    STEP {step.number}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-100">
                    {step.title}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-[28px] border border-slate-700/70 bg-[#142238] shadow-2xl shadow-black/20"
        >
          <div className="border-b border-slate-700/80 bg-[#182942] px-6 py-5 sm:px-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
                  <ClipboardList size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">
                    Complaint Details
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                    Fill in accurate details so we can investigate promptly.
                  </p>
                </div>
              </div>

              {selectedShop && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-200">
                  <Store size={13} />
                  {selectedShop.name}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-7 px-6 py-7 sm:px-9 sm:py-9">
            {loadingData ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-slate-400">
                <LoaderCircle
                  size={34}
                  className="animate-spin text-cyan-400"
                />
                <p className="text-sm font-medium">
                  Loading shops and complaint categories...
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      <Store size={15} className="text-cyan-400" />
                      Select Shop <span className="text-rose-400">*</span>
                    </label>

                    <select
                      value={shopId}
                      onChange={(event) => setShopId(event.target.value)}
                      required
                      className={inputClass}
                    >
                      <option value="">Choose a campus shop</option>
                      {shops.map((shop) => (
                        <option key={shop.id} value={shop.id}>
                          {shop.name}
                          {shop.location ? ` (${shop.location})` : ''}
                        </option>
                      ))}
                    </select>

                    {shops.length === 0 && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
                        <AlertCircle size={14} />
                        No active shops are currently available.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      <ClipboardList size={15} className="text-cyan-400" />
                      Complaint Category{' '}
                      <span className="text-rose-400">*</span>
                    </label>

                    <select
                      value={categoryId}
                      onChange={(event) => setCategoryId(event.target.value)}
                      required
                      className={inputClass}
                    >
                      <option value="">Choose a category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
                        <AlertCircle size={14} />
                        No complaint categories are currently available.
                      </p>
                    )}
                  </div>
                </div>

                {/* Quick Category Chips */}
                {categories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Quick pick:
                    </span>
                    {categories.map((cat) => {
                      const active = String(categoryId) === String(cat.id)
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategoryId(String(cat.id))}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                              : 'border-white/[0.08] bg-[#0d1829] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                          }`}
                        >
                          {cat.name}
                        </button>
                      )
                    })}
                  </div>
                )}

                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <label className={`${labelClass} mb-0`}>
                      <MessageSquare size={15} className="text-cyan-400" />
                      Describe Your Complaint{' '}
                      <span className="text-rose-400">*</span>
                    </label>
                    <span className="text-xs font-medium text-slate-500">
                      Be specific & constructive
                    </span>
                  </div>

                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                    rows={6}
                    maxLength={65535}
                    placeholder="Explain what happened, when it occurred, and any item or order details that help our team investigate..."
                    className={`${inputClass} min-h-40 resize-y leading-7`}
                  />

                  <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>Include date/time if relevant.</span>
                    <span className="font-semibold tabular-nums">
                      {description.length} characters
                    </span>
                  </div>
                </div>

                {/* Evidence Upload with Drag & Drop */}
                <div className="rounded-3xl border border-slate-700/80 bg-[#0d1829] p-5 sm:p-6">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                        <Upload size={19} />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-white">
                          Attach Evidence
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Drag & drop or click to upload photos or PDFs ·
                          Optional
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                      {attachments.length}/{MAX_FILES}
                    </span>
                  </div>

                  <label
                    onDragOver={(e) => {
                      e.preventDefault()
                      if (attachments.length < MAX_FILES) setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                      attachments.length >= MAX_FILES
                        ? 'cursor-not-allowed border-slate-700 bg-[#142238]/60 opacity-50'
                        : isDragging
                          ? 'cursor-pointer border-cyan-400 bg-cyan-400/10'
                          : 'cursor-pointer border-slate-700 bg-[#142238] hover:border-cyan-400/50 hover:bg-cyan-400/5'
                    }`}
                  >
                    <div className="mb-3 flex h-13 w-13 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
                      <Upload size={24} />
                    </div>

                    <span className="text-sm font-bold text-slate-200">
                      {isDragging
                        ? 'Drop files here'
                        : 'Click to upload or drag files here'}
                    </span>

                    <span className="mt-1.5 text-xs text-slate-500">
                      JPG, PNG, WEBP or PDF · Max 5 MB each
                    </span>

                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={handleFileChange}
                      disabled={attachments.length >= MAX_FILES}
                      className="hidden"
                    />
                  </label>

                  {attachments.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {attachments.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-[#142238] p-3"
                        >
                          {item.preview ? (
                            <img
                              src={item.preview}
                              alt={item.file.name}
                              className="h-14 w-14 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
                              <FileText size={26} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-200">
                              {item.file.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeAttachment(item.id)}
                            className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-400"
                            aria-label="Remove attachment"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Paperclip size={13} />
                    {MAX_FILES - attachments.length} upload slot(s) remaining
                  </p>
                </div>

                {/* Anonymous Toggle Switch */}
                <div className="rounded-3xl border border-slate-700/80 bg-[#0d1829] p-5 sm:p-6">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAnonymous}
                    onClick={() => setIsAnonymous((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-300">
                        <EyeOff size={20} />
                      </div>

                      <div>
                        <span className="block text-sm font-extrabold text-white">
                          Submit anonymously
                        </span>
                        <span className="mt-1 block text-xs leading-6 text-slate-400">
                          Hide your name from the public complaint feed.
                          CampusBite administrators can still verify your
                          account.
                        </span>
                      </div>
                    </div>

                    <span
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                        isAnonymous ? 'bg-violet-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          isAnonymous ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </>
            )}

            <div className="flex items-start gap-3 rounded-2xl border border-teal-400/20 bg-teal-400/5 p-4">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-teal-400"
              />
              <div>
                <p className="text-sm font-bold text-slate-200">
                  Fair & constructive reporting
                </p>
                <p className="mt-1 text-xs leading-6 text-slate-400">
                  Your complaint will be reviewed by the CampusBite team. Please
                  provide genuine information and respectful feedback.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-700/80 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={submitting}
                className="rounded-xl border border-slate-700 bg-[#0d1829] px-7 py-3.5 text-sm font-bold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  loadingData ||
                  submitting ||
                  shops.length === 0 ||
                  categories.length === 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-8 py-3.5 text-sm font-extrabold text-[#071421] shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Complaint
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
