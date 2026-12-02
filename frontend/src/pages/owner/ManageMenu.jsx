
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  UtensilsCrossed,
  X,
  ImagePlus,
  LoaderCircle,
  Store,
  CheckCircle2,
  CircleOff,
  Sparkles,
  Tag,
  Clock3,
  ArrowUpRight,
  Camera,
  ShoppingBag,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react'
import BackButton from '../../components/common/BackButton'
import api from '../../api/axios'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '')

const getImageUrl = (image) => {
  if (!image) return ''
  if (image.startsWith('http') || image.startsWith('blob:')) return image
  return `${API_BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`
}

const emptyForm = {
  name: '',
  description: '',
  image_url: '',
  price: '',
  discount_percent: '0',
  is_available: true,
}

const isAvailable = (item) =>
  item.is_available === true || Number(item.is_available) === 1

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 2,
  })}`

export default function ManageMenu() {
  const [items, setItems] = useState([])
  const [shop, setShop] = useState(null)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [pageError, setPageError] = useState('')

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(form.image_url ? getImageUrl(form.image_url) : '')
      return
    }

    const preview = URL.createObjectURL(imageFile)
    setImagePreview(preview)

    return () => URL.revokeObjectURL(preview)
  }, [imageFile, form.image_url])

  const fetchMenu = async () => {
    try {
      setLoading(true)
      setPageError('')

      let currentShop

      try {
        const shopResponse = await api.get('/shops/my-shop')
        currentShop = shopResponse.data?.shop || shopResponse.data
      } catch (error) {
        if (error.response?.status === 404) {
          setShop(null)
          setItems([])
          return
        }
        throw error
      }

      if (!currentShop?.id) {
        setShop(null)
        setItems([])
        return
      }

      setShop(currentShop)

      const response = await api.get('/food-items', {
        params: {
          shop_id: currentShop.id,
          page: 1,
          limit: 100,
        },
      })

      const data = response.data
      const menuItems = Array.isArray(data)
        ? data
        : data?.items || data?.foodItems || data?.data || []

      setItems(Array.isArray(menuItems) ? menuItems : [])
    } catch (error) {
      console.error('Menu fetch error:', error)
      setPageError(
        error.response?.data?.message ||
          'Unable to load your menu. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMenu()
  }, [])

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return items

    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query),
    )
  }, [items, search])

  const availableCount = items.filter(isAvailable).length
  const unavailableCount = items.length - availableCount

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setImageFile(null)
    setImagePreview('')
    setEditingId(null)
    setShowForm(false)
  }

  const openAddForm = () => {
    setForm(emptyForm)
    setImageFile(null)
    setEditingId(null)
    setShowForm(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name || '',
      description: item.description || '',
      image_url: item.image_url || '',
      price: String(item.price ?? ''),
      discount_percent: String(item.discount_percent ?? 0),
      is_available: isAvailable(item),
    })
    setImageFile(null)
    setShowForm(true)
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG and WEBP images are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    setImageFile(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!shop?.id) {
      toast.error('Please create your shop first.')
      return
    }

    if (!form.name.trim()) {
      toast.error('Food item name is required.')
      return
    }

    const price = Number(form.price)
    const discount = Number(form.discount_percent)

    if (!Number.isFinite(price) || price <= 0) {
      toast.error('Please enter a valid price.')
      return
    }

    if (
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      toast.error('Discount must be between 0 and 100.')
      return
    }

    try {
      setSaving(true)

      const formData = new FormData()
      formData.append('name', form.name.trim())
      formData.append('description', form.description.trim())
      formData.append('price', String(price))
      formData.append('discount_percent', String(discount))
      formData.append('is_available', String(form.is_available))

      if (imageFile) {
        formData.append('image', imageFile)
      }

      if (editingId) {
        await api.put(`/food-items/${editingId}`, formData)
        toast.success('Food item updated successfully.')
      } else {
        await api.post('/food-items', formData)
        toast.success('Food item added successfully.')
      }

      resetForm()
      await fetchMenu()
    } catch (error) {
      console.error('Food item save error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to save food item. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`,
    )

    if (!confirmed) return

    try {
      setDeletingId(item.id)
      await api.delete(`/food-items/${item.id}`)

      setItems((previous) =>
        previous.filter((food) => food.id !== item.id),
      )

      toast.success('Food item deleted successfully.')
    } catch (error) {
      console.error('Food item delete error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to delete this food item.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const toggleAvailability = async (item) => {
    const nextAvailability = !isAvailable(item)

    try {
      await api.put(`/food-items/${item.id}`, {
        is_available: nextAvailability,
      })

      setItems((previous) =>
        previous.map((food) =>
          food.id === item.id
            ? { ...food, is_available: nextAvailability }
            : food,
        ),
      )

      toast.success(
        nextAvailability
          ? 'Food item is now available.'
          : 'Food item marked unavailable.',
      )
    } catch (error) {
      console.error('Availability update error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to update availability.',
      )
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-700/80 bg-[#101d30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10'

  const labelClass =
    'mb-2 block text-sm font-medium text-slate-300'

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1424] px-4 py-12 text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 h-8 w-52 animate-pulse rounded-lg bg-slate-800" />
          <div className="mb-8 h-48 animate-pulse rounded-3xl bg-[#172438]" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((number) => (
              <div
                key={number}
                className="h-36 animate-pulse rounded-2xl bg-[#172438]"
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (pageError) {
    return (
      <div className="min-h-screen bg-[#0b1424] px-4 py-16 text-slate-100">
        <div className="mx-auto max-w-xl rounded-3xl border border-red-400/20 bg-[#172438] p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-red-400">
            <CircleOff size={30} />
          </div>
          <h2 className="text-xl font-bold">Unable to load menu</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {pageError}
          </p>
          <button
            onClick={fetchMenu}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-3 text-sm font-semibold text-[#071421] transition hover:brightness-110"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[#0b1424] px-4 py-16 text-slate-100">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-700/70 bg-[#172438] p-8 text-center shadow-2xl shadow-black/20 sm:p-12">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-cyan-400/10 text-cyan-400">
            <Store size={36} />
          </div>
          <h2 className="text-2xl font-bold">Create your shop first</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">
            You need to set up your shop before adding food items to your menu.
          </p>
          <a
            href="/owner/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 font-semibold text-[#071421] transition hover:brightness-110"
          >
            <Store size={18} />
            Set up my shop
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0b1424] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5">
          <BackButton />
        </div>

        <section className="relative mb-8 overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-[#192e46] via-[#12243a] to-[#111b30] p-6 shadow-2xl shadow-black/20 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-300">
                <Sparkles size={14} />
                OWNER MENU MANAGEMENT
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Manage your{' '}
                <span className="bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  menu
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Organize your food items, update prices and manage availability
                from one place.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/30 px-3 py-2">
                  <Store size={15} className="text-cyan-400" />
                  {shop.name}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/30 px-3 py-2">
                  <UtensilsCrossed size={15} className="text-teal-400" />
                  {items.length} menu items
                </span>
              </div>
            </div>

            <button
              onClick={openAddForm}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-6 py-3.5 text-sm font-bold text-[#071421] shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 hover:brightness-110"
            >
              <Plus size={19} />
              Add food item
            </button>
          </div>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-700/70 bg-[#172438] p-5 shadow-lg shadow-black/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Total food items</p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {items.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                <UtensilsCrossed size={23} />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              All items in your shop menu
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#172438] p-5 shadow-lg shadow-black/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Available items</p>
                <p className="mt-2 text-3xl font-bold text-teal-300">
                  {availableCount}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                <CheckCircle2 size={23} />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Currently visible as available
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#172438] p-5 shadow-lg shadow-black/10 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Unavailable items</p>
                <p className="mt-2 text-3xl font-bold text-violet-300">
                  {unavailableCount}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-400/10 text-violet-400">
                <CircleOff size={23} />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Temporarily hidden from availability
            </p>
          </div>
        </section>

        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Your food items
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              View and manage everything on your menu.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search food items..."
              className="w-full rounded-xl border border-slate-700 bg-[#172438] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
            />
          </div>
        </section>

        {filteredItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => {
              const available = isAvailable(item)
              const discount = Number(item.discount_percent || 0)
              const originalPrice = Number(item.price || 0)
              const finalPrice =
                originalPrice * (1 - discount / 100)

              return (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-slate-700/70 bg-[#172438] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-xl hover:shadow-cyan-950/20"
                >
                  <div className="relative h-52 overflow-hidden bg-[#101d30]">
                    {item.image_url ? (
                      <img
                        src={getImageUrl(item.image_url)}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#1b3048] to-[#101b2d]">
                        <ImageIcon
                          size={48}
                          className="text-slate-600"
                        />
                      </div>
                    )}

                    <div className="absolute left-4 top-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                          available
                            ? 'border-teal-400/30 bg-teal-950/80 text-teal-300'
                            : 'border-violet-400/30 bg-violet-950/80 text-violet-300'
                        }`}
                      >
                        {available ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <CircleOff size={13} />
                        )}
                        {available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="absolute right-4 top-4 rounded-lg border border-violet-300/20 bg-violet-950/90 px-3 py-1.5 text-xs font-bold text-violet-200 backdrop-blur-md">
                        {discount}% OFF
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-white transition group-hover:text-cyan-300">
                        {item.name}
                      </h3>
                      <span className="shrink-0 rounded-lg bg-cyan-400/10 px-2.5 py-1 text-sm font-bold text-cyan-300">
                        {formatPrice(finalPrice)}
                      </span>
                    </div>

                    <p className="min-h-10 text-sm leading-5 text-slate-400">
                      {item.description || 'No description provided.'}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-700/70 pt-4">
                      <div>
                        {discount > 0 ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 line-through">
                              {formatPrice(originalPrice)}
                            </span>
                            <span className="text-xs font-semibold text-teal-300">
                              Discounted price
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500">
                            Regular price
                          </span>
                        )}
                        <p className="mt-1 text-sm font-semibold text-slate-200">
                          {formatPrice(finalPrice)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(item)}
                          title="Edit food item"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-[#101d30] text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          title="Delete food item"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-[#101d30] text-red-400 transition hover:border-red-400/40 hover:bg-red-400/10 disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                        available
                          ? 'border-violet-400/20 bg-violet-400/5 text-violet-300 hover:bg-violet-400/10'
                          : 'border-teal-400/20 bg-teal-400/5 text-teal-300 hover:bg-teal-400/10'
                      }`}
                    >
                      {available ? (
                        <>
                          <CircleOff size={15} />
                          Mark as unavailable
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={15} />
                          Mark as available
                        </>
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-[#172438]/60 px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
              {search ? <Search size={28} /> : <ShoppingBag size={28} />}
            </div>
            <h3 className="text-xl font-bold text-white">
              {search ? 'No matching food items' : 'Your menu is empty'}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              {search
                ? 'Try another search term to find your food items.'
                : 'Start building your menu by adding your first food item.'}
            </p>

            {!search && (
              <button
                onClick={openAddForm}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-3 text-sm font-bold text-[#071421] transition hover:brightness-110"
              >
                <Plus size={18} />
                Add your first item
              </button>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              resetForm()
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700 bg-[#172438] shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-slate-700/80 bg-[#1b2c43] px-5 py-5 sm:px-7">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300">
                  <Sparkles size={14} />
                  MENU MANAGEMENT
                </div>
                <h2 className="text-xl font-bold text-white">
                  {editingId ? 'Edit food item' : 'Add new food item'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Enter the details of your food item below.
                </p>
              </div>

              <button
                onClick={resetForm}
                disabled={saving}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-[#101d30] text-slate-400 transition hover:border-red-400/30 hover:text-red-400 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
              <div>
                <label className={labelClass}>
                  Food item name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Chicken Burger"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your food item..."
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Price (৳) <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Tag
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="150"
                      min="0.01"
                      step="0.01"
                      className={`${inputClass} pl-11`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Discount (%)</label>
                  <div className="relative">
                    <Tag
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="number"
                      name="discount_percent"
                      value={form.discount_percent}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      max="100"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>Food image</label>
                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-[#101d30] p-5 transition hover:border-cyan-400/60 hover:bg-cyan-400/5">
                  {imagePreview ? (
                    <div className="relative w-full">
                      <img
                        src={imagePreview}
                        alt="Food preview"
                        className="h-48 w-full rounded-xl object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 opacity-0 transition group-hover:opacity-100">
                        <span className="flex items-center gap-2 rounded-lg bg-[#172438] px-4 py-2 text-sm font-semibold text-cyan-300">
                          <Camera size={16} />
                          Change image
                        </span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                        <ImagePlus size={24} />
                      </div>
                      <span className="text-sm font-semibold text-slate-200">
                        Upload food image
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        JPG, PNG or WEBP · Maximum 5 MB
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-700 bg-[#101d30] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                    <Clock3 size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Item availability
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Make this item available to students
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    name="is_available"
                    checked={form.is_available}
                    onChange={handleChange}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-600 transition peer-checked:bg-teal-500 peer-focus:ring-2 peer-focus:ring-teal-400/30" />
                  <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
                </label>
              </div>

              {form.price && Number(form.price) > 0 && (
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                  <p className="text-xs font-semibold tracking-wide text-cyan-300">
                    PRICE PREVIEW
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="text-2xl font-bold text-white">
                      {formatPrice(
                        Number(form.price) *
                          (1 -
                            Math.min(
                              100,
                              Math.max(0, Number(form.discount_percent) || 0),
                            ) /
                              100),
                      )}
                    </span>
                    {Number(form.discount_percent) > 0 && (
                      <>
                        <span className="text-sm text-slate-500 line-through">
                          {formatPrice(form.price)}
                        </span>
                        <span className="rounded-lg bg-violet-400/10 px-2 py-1 text-xs font-semibold text-violet-300">
                          {form.discount_percent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-700/80 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-700 bg-[#101d30] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-6 py-3 text-sm font-bold text-[#071421] shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      {editingId ? 'Save changes' : 'Add food item'}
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
