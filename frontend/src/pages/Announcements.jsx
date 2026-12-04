
import { useCallback, useEffect, useState } from 'react'
import {
  Bell,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Download,
  ExternalLink,
  LoaderCircle,
  Megaphone,
  CalendarDays,
  Store,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  Send,
  ShieldCheck,
  FileImage,
  CircleCheck,
  Clock3,
  ArrowUpRight,
  Layers,
  FileCheck2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/api\/?$/, '')

const MAX_FILES = 3
const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl
  }

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
}

function formatDate(date) {
  if (!date) return ''

  const value = new Date(date)

  if (Number.isNaN(value.getTime())) return ''

  return value.toLocaleString('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function getInitials(name) {
  if (!name) return 'CB'

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function AttachmentItem({ attachment }) {
  const [fileUrl, setFileUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl = ''

    const fetchAttachment = async () => {
      try {
        const response = await api.get(
          `/announcements/attachments/${attachment.id}`,
          { responseType: 'blob' }
        )

        objectUrl = URL.createObjectURL(response.data)

        if (active) {
          setFileUrl(objectUrl)
          setLoading(false)
        } else {
          URL.revokeObjectURL(objectUrl)
        }
      } catch (err) {
        let message = 'Unable to load this attachment.'

        if (err.response?.data instanceof Blob) {
          try {
            const errorText = await err.response.data.text()
            const errorData = JSON.parse(errorText)
            message = errorData.message || message
          } catch {
            // Keep default error message.
          }
        } else {
          message = err.response?.data?.message || message
        }

        if (active) {
          setError(message)
          setLoading(false)
        }
      }
    }

    fetchAttachment()

    return () => {
      active = false

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [attachment.id])

  const isImage = attachment.mime_type?.startsWith('image/')
  const fileName = attachment.original_filename || 'Attachment'

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
          <LoaderCircle size={19} className="animate-spin" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-200">
            {fileName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Loading attachment...
          </p>
        </div>
      </div>
    )
  }

  if (error || !fileUrl) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
        <p className="font-bold">{fileName}</p>
        <p className="mt-1 text-xs text-red-300/70">
          {error || 'Attachment unavailable.'}
        </p>
      </div>
    )
  }

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/70 transition hover:border-cyan-400/30 hover:shadow-lg hover:shadow-cyan-950/20">
      {isImage ? (
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden bg-slate-950"
        >
          <img
            src={fileUrl}
            alt={fileName}
            className="max-h-72 w-full object-contain transition duration-500 group-hover:scale-[1.02]"
          />
        </a>
      ) : (
        <div className="flex items-center gap-3 bg-gradient-to-r from-red-500/10 to-violet-500/10 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
            <FileText size={23} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-200">
              {fileName}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              PDF document
            </p>
          </div>

          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-300"
            title="Open PDF"
          >
            <ExternalLink size={17} />
          </a>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-slate-700/60 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          {isImage ? (
            <ImageIcon size={15} className="shrink-0 text-emerald-400" />
          ) : (
            <FileText size={15} className="shrink-0 text-red-400" />
          )}
          <span className="truncate text-xs font-medium text-slate-400">
            {fileName}
          </span>
        </div>

        <a
          href={fileUrl}
          download={fileName}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-400/10 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-400/20"
        >
          <Download size={14} />
          Download
        </a>
      </div>
    </div>
  )
}

function StatCard({ label, value, description, icon: Icon, color }) {
  const styles = {
    cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/10',
    emerald: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/10',
    violet: 'bg-violet-400/10 text-violet-300 ring-violet-400/10',
  }

  return (
    <div className="group rounded-2xl border border-slate-700/60 bg-slate-900/70 p-5 shadow-lg shadow-black/5 transition duration-300 hover:-translate-y-1 hover:border-slate-600">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-400">{label}</span>
        <div className={`rounded-xl p-2.5 ring-1 ${styles[color]}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-black tabular-nums text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

export default function Announcements() {
  const { user } = useAuth()

  const isOwner = user?.role === 'shop_owner'
  const isAdmin = user?.role === 'admin'

  const [announcements, setAnnouncements] = useState([])
  const [shopName, setShopName] = useState('')
  const [shopLogo, setShopLogo] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    body: '',
    is_published: true,
  })

  const [selectedFiles, setSelectedFiles] = useState([])
  const [existingAttachmentCount, setExistingAttachmentCount] = useState(0)

  const fetchAnnouncements = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      }

      const endpoint = isOwner
        ? '/announcements/my-announcements'
        : '/announcements'

      const response = await api.get(endpoint)

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Failed to load announcements.'
        )
      }

      setError('')
      setAnnouncements(response.data.announcements || [])
      setShopName(response.data.shop?.name || '')
      setShopLogo(response.data.shop?.logo_url || '')
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Unable to load announcements.'

      setError(message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [isOwner])

  useEffect(() => {
    fetchAnnouncements()
  }, [fetchAnnouncements])

  const openCreateForm = () => {
    setEditingId(null)

    setFormData({
      title: '',
      body: '',
      is_published: true,
    })

    setSelectedFiles([])
    setExistingAttachmentCount(0)
    setShowForm(true)
  }

  const openEditForm = (announcement) => {
    setEditingId(announcement.id)

    setFormData({
      title: announcement.title || '',
      body: announcement.body || '',
      is_published: Number(announcement.is_published) === 1,
    })

    setSelectedFiles([])
    setExistingAttachmentCount(announcement.attachments?.length || 0)
    setShowForm(true)
  }

  const closeForm = () => {
    if (submitting) return

    setShowForm(false)
    setEditingId(null)
    setSelectedFiles([])
    setExistingAttachmentCount(0)
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || [])

    if (existingAttachmentCount + files.length > MAX_FILES) {
      const remaining = MAX_FILES - existingAttachmentCount

      toast.error(
        remaining <= 0
          ? 'This announcement already has the maximum of 3 attachments.'
          : `You can add only ${remaining} more attachment(s).`
      )

      event.target.value = ''
      return
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(
          `${file.name}: Only JPG, PNG, WEBP and PDF are allowed.`
        )
        event.target.value = ''
        return
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: Maximum file size is 5 MB.`)
        event.target.value = ''
        return
      }
    }

    setSelectedFiles(files)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.title.trim() || !formData.body.trim()) {
      toast.error('Please provide both title and announcement body.')
      return
    }

    if (formData.title.trim().length > 150) {
      toast.error('Title cannot exceed 150 characters.')
      return
    }

    try {
      setSubmitting(true)

      const payload = new FormData()

      payload.append('title', formData.title.trim())
      payload.append('body', formData.body.trim())
      payload.append(
        'is_published',
        formData.is_published ? '1' : '0'
      )

      selectedFiles.forEach((file) => {
        payload.append('attachments', file)
      })

      if (editingId) {
        await api.put(`/announcements/${editingId}`, payload)
        toast.success('Announcement updated successfully.')
      } else {
        await api.post('/announcements', payload)
        toast.success('Announcement created successfully.')
      }

      setShowForm(false)
      setEditingId(null)
      setSelectedFiles([])
      setExistingAttachmentCount(0)

      await fetchAnnouncements()
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Failed to save announcement.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (announcement) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${announcement.title}"?`
    )

    if (!confirmed) return

    try {
      await api.delete(`/announcements/${announcement.id}`)

      toast.success('Announcement deleted successfully.')

      setAnnouncements((previous) =>
        previous.filter((item) => item.id !== announcement.id)
      )
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Failed to delete announcement.'
      )
    }
  }

  const filteredAnnouncements = announcements.filter((item) => {
    const term = search.toLowerCase().trim()

    const matchesSearch =
      !term ||
      item.title?.toLowerCase().includes(term) ||
      item.body?.toLowerCase().includes(term) ||
      item.shop_name?.toLowerCase().includes(term)

    const published = Number(item.is_published) === 1

    const matchesFilter =
      filter === 'all' ||
      (filter === 'published' && published) ||
      (filter === 'drafts' && !published)

    return matchesSearch && matchesFilter
  })

  const publishedCount = announcements.filter(
    (item) => Number(item.is_published) === 1
  ).length

  const draftCount = announcements.length - publishedCount

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-12 text-slate-100">

      {/* HERO */}
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-cyan-400/15 bg-gradient-to-br from-[#101d36] via-[#142c43] to-[#123e4b] px-6 py-9 shadow-2xl shadow-black/20 sm:px-10 sm:py-11">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-cyan-300/10" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 top-0 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-bold tracking-wider text-cyan-200">
              <Sparkles size={14} />
              CAMPUSBITE COMMUNITY
            </span>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Announcements
              <span className="ml-2 text-cyan-300">.</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Stay connected with the latest news, important updates and
              announcements from your campus food community.
            </p>

            <div className="mt-7 flex flex-wrap gap-5 border-t border-white/10 pt-5 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-2">
                <Bell size={15} className="text-cyan-300" />
                Community updates
              </span>
              <span className="flex items-center gap-2">
                <Store size={15} className="text-emerald-300" />
                Campus shops
              </span>
              <span className="flex items-center gap-2">
                <Paperclip size={15} className="text-violet-300" />
                Photos and documents
              </span>
            </div>
          </div>

          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center self-start rounded-3xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200 shadow-inner shadow-cyan-300/10 backdrop-blur-md sm:h-28 sm:w-28 sm:self-center">
            <Megaphone size={49} strokeWidth={1.5} />
            <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full border-4 border-[#142c43] bg-emerald-400" />
          </div>
        </div>
      </section>

      {/* OWNER SHOP INFORMATION */}
      {isOwner && shopName && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700/60 bg-slate-900/70 p-4 shadow-lg shadow-black/5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-800 text-cyan-300">
              {shopLogo ? (
                <img
                  src={getImageUrl(shopLogo)}
                  alt={shopName}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                />
              ) : (
                <Store size={22} />
              )}
            </div>

            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-300">
                Managing announcements for
              </p>
              <p className="mt-1 font-black text-white">{shopName}</p>
            </div>
          </div>

          <span className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300">
            <ShieldCheck size={15} />
            Owner workspace
          </span>
        </section>
      )}

      {/* OWNER STATS */}
      {isOwner && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard
            label="Total"
            value={announcements.length}
            description="Announcements"
            icon={Layers}
            color="cyan"
          />

          <StatCard
            label="Published"
            value={publishedCount}
            description="Visible to students"
            icon={CircleCheck}
            color="emerald"
          />

          <div className="col-span-2 sm:col-span-1">
            <StatCard
              label="Drafts"
              value={draftCount}
              description="Not published"
              icon={EyeOff}
              color="violet"
            />
          </div>
        </section>
      )}

      {/* TOOLBAR */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-300">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Stay Informed
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
              Latest Updates
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Explore what's happening around campus.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fetchAnnouncements(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-bold text-slate-300 shadow-sm transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3 text-sm font-bold text-[#071525] shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:from-cyan-400 hover:to-teal-400"
              >
                <Plus size={18} />
                Create Announcement
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/70 p-3 shadow-lg shadow-black/5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search announcements, shops..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10"
            />
          </div>

          {isOwner && (
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'published', label: 'Published' },
                { value: 'drafts', label: 'Drafts' },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`rounded-xl px-4 py-3 text-xs font-bold transition ${
                    filter === item.value
                      ? 'bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-950/30'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LOADING */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-700/60 bg-slate-900/70 py-20 shadow-lg">
          <div className="rounded-2xl border border-cyan-400/10 bg-cyan-400/10 p-4">
            <LoaderCircle
              size={34}
              className="animate-spin text-cyan-300"
            />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-300">
            Loading announcements...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Getting the latest campus updates
          </p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="rounded-3xl border border-red-400/20 bg-slate-900/80 p-10 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-red-300">
            <Bell size={29} />
          </div>

          <h3 className="mt-5 text-xl font-black text-white">
            Unable to load announcements
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={() => fetchAnnouncements()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && filteredAnnouncements.length === 0 && (
        <div className="rounded-3xl border border-slate-700/60 bg-slate-900/70 px-6 py-16 text-center shadow-lg">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-400/10 text-cyan-300">
            {search ? <Search size={36} /> : <Megaphone size={36} />}
          </div>

          <h3 className="mt-5 text-xl font-black text-white">
            {search
              ? 'No matching announcements'
              : filter === 'drafts'
                ? 'No draft announcements'
                : isOwner
                  ? 'No announcements yet'
                  : 'No announcements available'}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-slate-400">
            {search
              ? 'Try another keyword to find what you are looking for.'
              : isOwner
                ? 'Create your first announcement and share important updates with campus students.'
                : 'Shop announcements will appear here when they are published.'}
          </p>

          {isOwner && !search && filter === 'all' && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              <Plus size={17} />
              Create Announcement
            </button>
          )}
        </div>
      )}

      {/* ANNOUNCEMENT FEED */}
      {!loading && !error && filteredAnnouncements.length > 0 && (
        <div className="space-y-5">
          {filteredAnnouncements.map((announcement) => {
            const published = Number(announcement.is_published) === 1
            const shopLabel =
              announcement.shop_name || shopName || 'Campus Shop'

            return (
              <article
                key={announcement.id}
                className="group overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900/80 shadow-lg shadow-black/5 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/25 hover:shadow-xl hover:shadow-cyan-950/10"
              >
                <div className="p-5 sm:p-7">

                  {/* SHOP HEADER */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {announcement.shop_logo ? (
                        <img
                          src={getImageUrl(announcement.shop_logo)}
                          alt={shopLabel}
                          className="h-12 w-12 shrink-0 rounded-2xl border border-slate-700 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/10 to-violet-400/10 text-sm font-black text-cyan-300">
                          {getInitials(shopLabel)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-black text-white sm:text-base">
                          {shopLabel}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} />
                            {formatDate(announcement.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {(isOwner || isAdmin) && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
                          published
                            ? 'border-emerald-400/15 bg-emerald-400/10 text-emerald-300'
                            : 'border-amber-400/15 bg-amber-400/10 text-amber-300'
                        }`}
                      >
                        {published ? (
                          <Eye size={12} />
                        ) : (
                          <EyeOff size={12} />
                        )}
                        {published ? 'Published' : 'Draft'}
                      </span>
                    )}
                  </div>

                  {/* CONTENT */}
                  <div className="mt-6">
                    <div className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      Campus Update
                    </div>

                    <h2 className="text-xl font-black leading-snug tracking-tight text-white transition group-hover:text-cyan-200 sm:text-2xl">
                      {announcement.title}
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-400">
                      {announcement.body}
                    </p>
                  </div>

                  {/* ATTACHMENTS */}
                  {announcement.attachments?.length > 0 && (
                    <div className="mt-6 border-t border-slate-700/60 pt-5">
                      <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        <Paperclip size={15} className="text-cyan-300" />
                        Attachments
                        <span className="rounded-full bg-cyan-400/10 px-2 py-0.5 text-[10px] text-cyan-300">
                          {announcement.attachments.length}
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {announcement.attachments.map((attachment) => (
                          <AttachmentItem
                            key={attachment.id}
                            attachment={attachment}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ACTIONS */}
                  {(isOwner || isAdmin) && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/60 pt-4">
                      <span className="text-xs font-medium text-slate-500">
                        {isOwner ? 'Announcement management' : 'Admin controls'}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => openEditForm(announcement)}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(announcement)}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-400/20 px-4 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-400/10"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* RESULTS */}
      {!loading && !error && filteredAnnouncements.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/60 pt-5">
          <p className="text-xs font-medium text-slate-500">
            Showing {filteredAnnouncements.length} announcement(s)
          </p>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck size={14} />
            CampusBite community updates
          </span>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showForm && isOwner && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-md sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm()
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700 bg-[#101c30] shadow-2xl shadow-black/40">

            {/* MODAL HEADER */}
            <div className="relative overflow-hidden border-b border-cyan-300/10 bg-gradient-to-r from-[#142d45] to-[#16414c] px-5 py-6 text-white sm:px-7">
              <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full border-[22px] border-cyan-200/10" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-cyan-200">
                    <Megaphone size={13} />
                    CAMPUSBITE ANNOUNCEMENTS
                  </span>

                  <h2 className="mt-3 text-xl font-black sm:text-2xl">
                    {editingId ? 'Edit Announcement' : 'Create Announcement'}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-slate-300 sm:text-sm">
                    Share important updates with campus students.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-white transition hover:bg-white/10 disabled:opacity-50"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-7"
            >
              <div>
                <label className="mb-2 block text-sm font-extrabold text-slate-200">
                  Announcement Title <span className="text-cyan-300">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  maxLength={150}
                  required
                  placeholder="e.g. Special lunch offer this week"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10"
                />

                <p className="mt-1.5 text-right text-xs font-medium text-slate-500">
                  {formData.title.length}/150 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-extrabold text-slate-200">
                  Announcement Details <span className="text-cyan-300">*</span>
                </label>

                <textarea
                  name="body"
                  value={formData.body}
                  onChange={handleInputChange}
                  required
                  rows={6}
                  placeholder="Write your announcement details here..."
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10"
                />
              </div>

              {/* FILE UPLOAD */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="text-sm font-extrabold text-slate-200">
                    Attachments
                  </label>
                  <span className="text-xs font-semibold text-slate-500">
                    {existingAttachmentCount + selectedFiles.length}/{MAX_FILES} files
                  </span>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/50 px-4 py-7 text-center transition hover:border-cyan-400/40 hover:bg-cyan-400/5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                    <Paperclip size={22} />
                  </div>

                  <span className="mt-3 text-sm font-extrabold text-slate-200">
                    Choose files to upload
                  </span>

                  <span className="mt-1 text-xs leading-5 text-slate-500">
                    JPG, PNG, WEBP or PDF
                  </span>
                  <span className="text-xs text-slate-500">
                    Maximum 3 files · 5 MB each
                  </span>

                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleFileChange}
                    disabled={existingAttachmentCount >= MAX_FILES}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 p-3"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                          <FileImage size={18} />
                        </div>

                        <span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-300">
                          {file.name}
                        </span>

                        <span className="shrink-0 text-[10px] font-medium text-slate-500">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {editingId
                    ? 'New files will be added to the existing attachments.'
                    : 'Attachments are optional. You can upload images or PDF documents.'}
                </p>
              </div>

              {/* PUBLISH OPTION */}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-700 bg-gradient-to-r from-slate-900 to-cyan-950/20 p-4">
                <input
                  type="checkbox"
                  checked={formData.is_published}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      is_published: event.target.checked,
                    }))
                  }
                  className="mt-1 h-4 w-4 accent-cyan-400"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-slate-200">
                    {formData.is_published ? (
                      <Eye size={16} className="text-emerald-300" />
                    ) : (
                      <EyeOff size={16} className="text-amber-300" />
                    )}

                    {formData.is_published
                      ? 'Publish immediately'
                      : 'Save as draft'}
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {formData.is_published
                      ? 'Students and other authenticated users can see this announcement.'
                      : 'This announcement will remain unpublished.'}
                  </p>
                </div>
              </label>

              {/* FORM BUTTONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-700 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-bold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:from-cyan-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingId ? <Pencil size={16} /> : <Send size={16} />}
                      {editingId ? 'Save Changes' : 'Create Announcement'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
