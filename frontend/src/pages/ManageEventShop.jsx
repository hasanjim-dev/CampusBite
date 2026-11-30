import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Store,
  ArrowLeft,
  Save,
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  UtensilsCrossed,
  LoaderCircle,
  X,
} from 'lucide-react'
import api from '../api/axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/api\/?$/, '')

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
}

const emptyShop = {
  name: '',
  description: '',
  location: '',
  contact_phone: '',
  contact_email: '',
  opening_hours: '',
  logo_url: '',
}

const emptyItem = {
  name: '',
  description: '',
  price: '',
  discount_percent: '0',
  is_available: true,
}

const inputClass =
  'w-full rounded-xl border border-[#e9e5dc] bg-[#fcfbf8] px-4 py-3 text-sm text-[#292d23] outline-none transition placeholder:text-[#aaa99f] focus:border-[#e97835] focus:bg-white focus:ring-4 focus:ring-orange-100/70'

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-[#414438]">{label}</span>
      {children}
    </label>
  )
}

function isAvailable(item) {
  return Number(item.is_available) === 1 || item.is_available === true
}

export default function ManageEventShop() {
  const { eventId } = useParams()
  const navigate = useNavigate()

  const [shop, setShop] = useState(emptyShop)
  const [items, setItems] = useState([])
  const [logoFile, setLogoFile] = useState(null)
  const [itemImage, setItemImage] = useState(null)
  const [itemForm, setItemForm] = useState(emptyItem)
  const [editingId, setEditingId] = useState(null)
  const [showItemForm, setShowItemForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingShop, setSavingShop] = useState(false)
  const [savingItem, setSavingItem] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [pageError, setPageError] = useState('')

  const fetchEventShop = useCallback(async () => {
    try {
      setLoading(true)
      setPageError('')

      const response = await api.get(`/events/${eventId}/my-shop`)
      const data = response.data

      setShop({
        name: data.shop?.name || '',
        description: data.shop?.description || '',
        location: data.shop?.location || '',
        contact_phone: data.shop?.contact_phone || '',
        contact_email: data.shop?.contact_email || '',
        opening_hours: data.shop?.opening_hours || '',
        logo_url: data.shop?.logo_url || '',
      })

      setItems(data.food_items || [])
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
          'Could not load your event shop.'
      )
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    // Fetch data and update state when the request completes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEventShop()
  }, [fetchEventShop])

  const logoPreview = useMemo(
    () => (logoFile ? URL.createObjectURL(logoFile) : ''),
    [logoFile]
  )

  const itemImagePreview = useMemo(
    () => (itemImage ? URL.createObjectURL(itemImage) : ''),
    [itemImage]
  )

  useEffect(() => {
    if (!logoPreview) return
    return () => URL.revokeObjectURL(logoPreview)
  }, [logoPreview])

  useEffect(() => {
    if (!itemImagePreview) return
    return () => URL.revokeObjectURL(itemImagePreview)
  }, [itemImagePreview])

  const handleShopChange = (event) => {
    const { name, value } = event.target
    setShop((previous) => ({ ...previous, [name]: value }))
  }

  const validateImage = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, JPEG, PNG and WEBP images are allowed.')
      return false
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5 MB or smaller.')
      return false
    }

    return true
  }

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (file && validateImage(file)) {
      setLogoFile(file)
    }
  }

  const handleItemImageChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (file && validateImage(file)) {
      setItemImage(file)
    }
  }

  const handleShopSubmit = async (event) => {
    event.preventDefault()

    if (!shop.name.trim()) {
      toast.error('Shop name is required.')
      return
    }

    const formData = new FormData()

    Object.entries(shop).forEach(([key, value]) => {
      if (key !== 'logo_url') {
        formData.append(key, value ?? '')
      }
    })

    if (logoFile) {
      formData.append('image', logoFile)
    }

    try {
      setSavingShop(true)

      await api.put(`/events/${eventId}/my-shop`, formData)

      setLogoFile(null)
      toast.success('Event shop updated successfully.')
      await fetchEventShop()
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not update event shop.'
      )
    } finally {
      setSavingShop(false)
    }
  }

  const resetItemForm = () => {
    setItemForm(emptyItem)
    setItemImage(null)
    setEditingId(null)
    setShowItemForm(false)
  }

  const openAddForm = () => {
    setItemForm(emptyItem)
    setItemImage(null)
    setEditingId(null)
    setShowItemForm(true)
  }

  const openEditForm = (item) => {
    setItemForm({
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      discount_percent: String(item.discount_percent ?? 0),
      is_available: isAvailable(item),
    })
    setItemImage(null)
    setEditingId(item.id)
    setShowItemForm(true)
  }

  const handleItemChange = (event) => {
    const { name, value, type, checked } = event.target

    setItemForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleItemSubmit = async (event) => {
    event.preventDefault()

    if (!itemForm.name.trim()) {
      toast.error('Food item name is required.')
      return
    }

    if (
      itemForm.price === '' ||
      !Number.isFinite(Number(itemForm.price)) ||
      Number(itemForm.price) < 0 ||
      !/^\d+(\.\d{1,2})?$/.test(itemForm.price)
    ) {
      toast.error('Enter a valid price with up to two decimal places.')
      return
    }

    if (
      itemForm.discount_percent === '' ||
      !Number.isFinite(Number(itemForm.discount_percent)) ||
      Number(itemForm.discount_percent) < 0 ||
      Number(itemForm.discount_percent) > 100 ||
      !/^\d+(\.\d{1,2})?$/.test(itemForm.discount_percent)
    ) {
      toast.error('Discount must be between 0 and 100.')
      return
    }

    const formData = new FormData()
    formData.append('name', itemForm.name.trim())
    formData.append('description', itemForm.description.trim())
    formData.append('price', itemForm.price)
    formData.append('discount_percent', itemForm.discount_percent)
    formData.append('is_available', String(itemForm.is_available))

    if (itemImage) {
      formData.append('image', itemImage)
    }

    try {
      setSavingItem(true)

      if (editingId) {
        await api.put(
          `/events/${eventId}/my-shop/food-items/${editingId}`,
          formData
        )
        toast.success('Food item updated successfully.')
      } else {
        await api.post(
          `/events/${eventId}/my-shop/food-items`,
          formData
        )
        toast.success('Food item added successfully.')
      }

      resetItemForm()
      await fetchEventShop()
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not save food item.'
      )
    } finally {
      setSavingItem(false)
    }
  }

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this food item?')) {
      return
    }

    try {
      setDeletingId(itemId)

      await api.delete(
        `/events/${eventId}/my-shop/food-items/${itemId}`
      )

      setItems((previous) =>
        previous.filter((item) => item.id !== itemId)
      )

      toast.success('Food item deleted.')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not delete food item.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle className="animate-spin text-orange-500" size={36} />
      </div>
    )
  }

  if (pageError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <button
          type="button"
          onClick={() => navigate(`/events/${eventId}`)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-orange-600"
        >
          <ArrowLeft size={17} /> Back to event
        </button>
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          <p className="font-bold">Unable to open your event shop</p>
          <p className="mt-2 text-sm">{pageError}</p>
          <button
            type="button"
            onClick={fetchEventShop}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-16">
      <button
        type="button"
        onClick={() => navigate(`/events/${eventId}`)}
        className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-orange-600"
      >
        <ArrowLeft size={17} /> Back to event
      </button>

      <div className="mb-8 rounded-3xl bg-[#292d23] p-6 text-white md:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500">
            <Store size={24} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-200">
              Event participant
            </p>
            <h1 className="text-2xl font-black md:text-3xl">
              Manage Your Event Shop
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-300">
          Update your event shop profile and manage the food items you want
          to offer at this event.
        </p>
      </div>

      <form
        onSubmit={handleShopSubmit}
        className="mb-10 rounded-3xl border border-[#ece8df] bg-white p-5 shadow-sm md:p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <Store className="text-orange-500" size={23} />
          <div>
            <h2 className="text-xl font-extrabold text-[#292d23]">
              Shop Information
            </h2>
            <p className="text-sm text-gray-500">
              Set up the information visitors will see.
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-5 rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-4">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {(logoPreview || shop.logo_url) ? (
              <img
                src={logoPreview || getImageUrl(shop.logo_url)}
                alt="Event shop logo preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-orange-400">
                <Store size={34} />
                <span className="text-[10px] font-semibold">No logo</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-700 transition hover:bg-orange-100">
              <ImagePlus size={17} />
              {logoFile ? 'Change selected logo' : shop.logo_url ? 'Change shop logo' : 'Upload shop logo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleLogoChange}
              />
            </label>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {logoFile ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                    <ImagePlus size={13} />
                    New logo selected
                  </span>
                  <span className="text-xs text-gray-600">
                    {logoFile.name} · {(logoFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                  <button
                    type="button"
                    onClick={() => setLogoFile(null)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <X size={13} />
                    Remove selection
                  </button>
                </>
              ) : shop.logo_url ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                  <Store size={13} />
                  Logo saved successfully
                </span>
              ) : (
                <span className="text-xs text-gray-500">
                  No logo selected yet.
                </span>
              )}
            </div>

            <p className="mt-2 text-xs text-gray-400">
              JPG, PNG or WEBP · Maximum 5 MB
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Shop name *">
            <input
              className={inputClass}
              name="name"
              value={shop.name}
              onChange={handleShopChange}
              maxLength={150}
              required
              placeholder="Your event shop name"
            />
          </Field>

          <Field label="Location">
            <input
              className={inputClass}
              name="location"
              value={shop.location}
              onChange={handleShopChange}
              maxLength={255}
              placeholder="Event venue / stall location"
            />
          </Field>

          <Field label="Contact phone">
            <input
              className={inputClass}
              name="contact_phone"
              value={shop.contact_phone}
              onChange={handleShopChange}
              maxLength={30}
              placeholder="Phone number"
            />
          </Field>

          <Field label="Contact email">
            <input
              className={inputClass}
              type="email"
              name="contact_email"
              value={shop.contact_email}
              onChange={handleShopChange}
              maxLength={150}
              placeholder="Email address"
            />
          </Field>

          <Field label="Opening hours">
            <input
              className={inputClass}
              name="opening_hours"
              value={shop.opening_hours}
              onChange={handleShopChange}
              maxLength={255}
              placeholder="e.g. 10:00 AM - 6:00 PM"
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Shop description">
              <textarea
                className={`${inputClass} min-h-28 resize-y`}
                name="description"
                value={shop.description}
                onChange={handleShopChange}
                placeholder="Tell visitors about your event shop..."
              />
            </Field>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={savingShop}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingShop ? (
              <LoaderCircle className="animate-spin" size={17} />
            ) : (
              <Save size={17} />
            )}
            {savingShop ? 'Saving...' : 'Save Shop Information'}
          </button>
        </div>
      </form>

      <section className="rounded-3xl border border-[#ece8df] bg-white p-5 shadow-sm md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="text-orange-500" size={24} />
            <div>
              <h2 className="text-xl font-extrabold text-[#292d23]">
                Event Menu
              </h2>
              <p className="text-sm text-gray-500">
                {items.length} menu item{items.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#292d23] px-4 py-3 text-sm font-bold text-white hover:bg-orange-600"
          >
            <Plus size={17} /> Add Food Item
          </button>
        </div>

        {showItemForm && (
          <form
            onSubmit={handleItemSubmit}
            className="mb-7 rounded-2xl border border-orange-100 bg-orange-50/50 p-5"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="font-extrabold text-[#292d23]">
                {editingId ? 'Edit Food Item' : 'Add Food Item'}
              </h3>
              <button
                type="button"
                onClick={resetItemForm}
                className="rounded-lg p-2 text-gray-500 hover:bg-white"
                aria-label="Close food item form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Food item name *">
                <input
                  className={inputClass}
                  name="name"
                  value={itemForm.name}
                  onChange={handleItemChange}
                  maxLength={150}
                  required
                  placeholder="Food name"
                />
              </Field>

              <Field label="Price *">
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="0.01"
                  name="price"
                  value={itemForm.price}
                  onChange={handleItemChange}
                  required
                  placeholder="0.00"
                />
              </Field>

              <Field label="Discount (%)">
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  name="discount_percent"
                  value={itemForm.discount_percent}
                  onChange={handleItemChange}
                />
              </Field>

              <Field label="Food image">
                <input
                  className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-orange-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-orange-700`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleItemImageChange}
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Description">
                  <textarea
                    className={`${inputClass} min-h-24 resize-y`}
                    name="description"
                    value={itemForm.description}
                    onChange={handleItemChange}
                    placeholder="Describe this food item..."
                  />
                </Field>
              </div>

              {itemImagePreview && (
                <div className="md:col-span-2">
                  <img
                    src={itemImagePreview}
                    alt="Food preview"
                    className="h-28 w-28 rounded-xl border border-gray-200 object-cover"
                  />
                </div>
              )}

              <label className="flex items-center gap-3 text-sm font-semibold text-gray-700 md:col-span-2">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={itemForm.is_available}
                  onChange={handleItemChange}
                  className="h-4 w-4 accent-orange-500"
                />
                Available for visitors
              </label>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={resetItemForm}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingItem}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                {savingItem && (
                  <LoaderCircle className="animate-spin" size={16} />
                )}
                {editingId ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </form>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
            <UtensilsCrossed className="mx-auto text-gray-300" size={34} />
            <p className="mt-3 font-bold text-gray-600">
              No food items yet
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Add your first item to your event menu.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex gap-4 rounded-2xl border border-gray-100 p-4"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-orange-50">
                  {item.image_url ? (
                    <img
                      src={getImageUrl(item.image_url)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-orange-400">
                      <UtensilsCrossed size={28} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-extrabold text-[#292d23]">
                      {item.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        isAvailable(item)
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {isAvailable(item) ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-extrabold text-orange-600">
                      ৳{Number(item.final_price ?? item.price).toFixed(2)}
                    </span>
                    {Number(item.discount_percent) > 0 && (
                      <>
                        <span className="text-xs text-gray-400 line-through">
                          ৳{Number(item.price).toFixed(2)}
                        </span>
                        <span className="text-xs font-bold text-green-700">
                          {item.discount_percent}% off
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700 hover:bg-orange-100"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      disabled={deletingId === item.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingId === item.id ? (
                        <LoaderCircle className="animate-spin" size={13} />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
