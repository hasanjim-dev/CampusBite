import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Store,
  MapPin,
  Phone,
  Clock,
  ImagePlus,
  Save,
  Plus,
  Mail,
  LoaderCircle,
  ArrowUpRight,
  Camera,
  Sparkles,
  CheckCircle2,
  Utensils,
  Building2,
  Upload,
  Eye,
  UtensilsCrossed,
  X,
  Circle,
} from 'lucide-react'
import BackButton from '../../components/common/BackButton'
import api from '../../api/axios'
import { getImageUrl } from '../../utils/imageUrl'

const emptyShop = {
  name: '',
  description: '',
  location: '',
  contact_phone: '',
  contact_email: '',
  opening_hours: '',
  logo_url: '',
}

const inputClass =
  'w-full rounded-2xl border border-slate-700/80 bg-[#111d30] px-4 py-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10'

function Field({ label, icon: Icon, children, required = false }) {
  return (
    <div className="space-y-2.5">
      <label className="flex items-center gap-2 text-sm font-bold text-slate-200">
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10 text-cyan-300">
            <Icon size={15} />
          </span>
        )}
        {label}
        {required && <span className="text-rose-400">*</span>}
      </label>
      {children}
    </div>
  )
}

function SectionHeading({ icon: Icon, title, description, number }) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-300">
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-extrabold tracking-tight text-white">
            {title}
          </h2>
          <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {number}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
    </div>
  )
}

export default function ManageShop() {
  const [shop, setShop] = useState(emptyShop)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')
  const [shopId, setShopId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!logoPreview) return
    return () => URL.revokeObjectURL(logoPreview)
  }, [logoPreview])

  useEffect(() => {
    let active = true

    const fetchShop = async () => {
      try {
        const response = await api.get('/shops/my-shop')
        const data = response.data.shop
        if (!active) return

        setShopId(data.id)
        setShop({
          name: data.name || '',
          description: data.description || '',
          location: data.location || '',
          contact_phone: data.contact_phone || '',
          contact_email: data.contact_email || '',
          opening_hours: data.opening_hours || '',
          logo_url: data.logo_url || '',
        })
      } catch (error) {
        if (!active) return
        if (error.response?.status === 404) {
          setShopId(null)
          setShop(emptyShop)
        } else {
          setLoadError(
            error.response?.data?.message ||
              'Could not load your shop information.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchShop()
    return () => {
      active = false
    }
  }, [])

  const currentLogo = logoPreview || getImageUrl(shop.logo_url)

  const completeness = useMemo(() => {
    const checks = [
      { label: 'Shop name', done: Boolean(shop.name.trim()) },
      { label: 'Description', done: Boolean(shop.description.trim()) },
      { label: 'Campus location', done: Boolean(shop.location.trim()) },
      { label: 'Opening hours', done: Boolean(shop.opening_hours.trim()) },
      { label: 'Phone number', done: Boolean(shop.contact_phone.trim()) },
      { label: 'Email address', done: Boolean(shop.contact_email.trim()) },
      { label: 'Shop logo', done: Boolean(currentLogo) },
    ]
    const completedCount = checks.filter((c) => c.done).length
    const percent = Math.round((completedCount / checks.length) * 100)
    return { checks, completedCount, percent }
  }, [shop, currentLogo])

  const handleChange = (event) => {
    const { name, value } = event.target
    setShop((previous) => ({ ...previous, [name]: value }))
  }

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, JPEG, PNG and WEBP images are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Logo image must be 5 MB or smaller.')
      event.target.value = ''
      return
    }

    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    event.target.value = ''
  }

  const clearSelectedLogo = () => {
    setLogoFile(null)
    setLogoPreview('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!shop.name.trim()) {
      toast.error('Shop name is required.')
      return
    }

    setSaving(true)

    const formData = new FormData()
    formData.append('name', shop.name.trim())
    formData.append('description', shop.description.trim())
    formData.append('location', shop.location.trim())
    formData.append('contact_phone', shop.contact_phone.trim())
    formData.append('contact_email', shop.contact_email.trim())
    formData.append('opening_hours', shop.opening_hours.trim())

    if (logoFile) {
      formData.append('image', logoFile)
    }

    try {
      if (shopId) {
        const response = await api.put('/shops/my-shop', formData)
        const updated = response.data.shop

        setShopId(updated.id)
        setShop({
          name: updated.name || '',
          description: updated.description || '',
          location: updated.location || '',
          contact_phone: updated.contact_phone || '',
          contact_email: updated.contact_email || '',
          opening_hours: updated.opening_hours || '',
          logo_url: updated.logo_url || '',
        })

        clearSelectedLogo()
        toast.success('Shop information updated successfully.')
      } else {
        const response = await api.post('/shops', formData)
        const created = response.data.shop

        setShopId(created.id)
        setShop({
          name: created.name || '',
          description: created.description || '',
          location: created.location || '',
          contact_phone: created.contact_phone || '',
          contact_email: created.contact_email || '',
          opening_hours: created.opening_hours || '',
          logo_url: created.logo_url || '',
        })

        clearSelectedLogo()
        toast.success('Your shop has been created successfully.')
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not save shop information.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
          <LoaderCircle size={30} className="animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate-400">
          Loading your shop information...
        </p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <BackButton fallback="/owner" />
        <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-6 text-rose-300">
          {loadError}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton fallback="/owner" />

        {shopId && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/shops/${shopId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400/20"
            >
              <Eye size={14} />
              View Public Page
            </Link>
            <Link
              to="/owner/menu"
              className="inline-flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-400/10 px-4 py-2 text-xs font-bold text-teal-200 transition hover:bg-teal-400/20"
            >
              <UtensilsCrossed size={14} />
              Manage Menu
            </Link>
          </div>
        )}
      </div>

      {/* Hero Header */}
      <section className="relative isolate overflow-hidden rounded-[30px] border border-slate-700/70 bg-gradient-to-br from-[#172b43] via-[#10243a] to-[#101a30] px-6 py-8 text-white shadow-2xl shadow-black/20 sm:px-9 sm:py-10">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="absolute -bottom-28 right-1/3 -z-10 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-cyan-200">
              <Sparkles size={14} />
              OWNER STUDIO
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {shopId ? 'Manage your shop' : 'Bring your shop online'}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              {shopId
                ? 'Keep your shop profile fresh. Update your details and preview how students see your storefront.'
                : 'Create your shop profile and introduce your food business to the CampusBite community.'}
            </p>

            {/* Profile Completeness Bar */}
            <div className="mt-6 max-w-md rounded-2xl border border-white/10 bg-[#0b1627]/65 p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">Profile Completeness</span>
                <span className="text-teal-300">
                  {completeness.percent}% ({completeness.completedCount}/
                  {completeness.checks.length})
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 transition-all duration-500"
                  style={{ width: `${completeness.percent}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
                {completeness.checks.map((check) => (
                  <span
                    key={check.label}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      check.done ? 'text-teal-300' : 'text-slate-500'
                    }`}
                  >
                    {check.done ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <Circle size={12} />
                    )}
                    {check.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex h-32 w-32 shrink-0 items-center justify-center self-start overflow-hidden rounded-[30px] border border-white/15 bg-white/10 text-cyan-300 shadow-inner md:h-36 md:w-36 md:self-center">
            {currentLogo ? (
              <img
                src={currentLogo}
                alt="Shop logo"
                className="h-full w-full object-cover"
              />
            ) : (
              <Store size={58} strokeWidth={1.2} />
            )}
          </div>
        </div>
      </section>

      {!shopId && (
        <div className="flex items-start gap-3 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4 text-sm text-cyan-100">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="font-bold">Your shop is not set up yet</p>
            <p className="mt-1 leading-6 text-slate-400">
              Complete the information below to create your shop profile.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section className="rounded-[26px] border border-slate-700/70 bg-[#172438] p-5 shadow-xl shadow-black/10 sm:p-7">
              <SectionHeading
                icon={Building2}
                title="Basic information"
                description="Tell students about your food shop."
                number="01"
              />

              <div className="mt-7 space-y-5">
                <Field label="Shop name" icon={Store} required>
                  <input
                    name="name"
                    value={shop.name}
                    onChange={handleChange}
                    required
                    maxLength={150}
                    placeholder="e.g. Campus Kitchen"
                    className={inputClass}
                  />
                </Field>

                <Field label="Shop description" icon={Utensils}>
                  <textarea
                    name="description"
                    value={shop.description}
                    onChange={handleChange}
                    rows={5}
                    placeholder="What makes your shop special? Tell students about your food, specialties and experience..."
                    className={`${inputClass} min-h-32 resize-y leading-7`}
                  />
                  <div className="text-right text-xs text-slate-500">
                    {shop.description.length} characters
                  </div>
                </Field>
              </div>
            </section>

            <section className="rounded-[26px] border border-slate-700/70 bg-[#172438] p-5 shadow-xl shadow-black/10 sm:p-7">
              <SectionHeading
                icon={MapPin}
                title="Contact & location"
                description="Help students find and contact your shop."
                number="02"
              />

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <Field label="Shop location" icon={MapPin}>
                  <input
                    name="location"
                    value={shop.location}
                    onChange={handleChange}
                    placeholder="Building, floor or campus area"
                    className={inputClass}
                  />
                </Field>

                <Field label="Contact number" icon={Phone}>
                  <input
                    name="contact_phone"
                    value={shop.contact_phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </Field>

                <Field label="Contact email" icon={Mail}>
                  <input
                    type="email"
                    name="contact_email"
                    value={shop.contact_email}
                    onChange={handleChange}
                    placeholder="shop@example.com"
                    className={inputClass}
                  />
                </Field>

                <Field label="Opening hours" icon={Clock}>
                  <input
                    name="opening_hours"
                    value={shop.opening_hours}
                    onChange={handleChange}
                    placeholder="9:00 AM - 8:00 PM"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6">
            {/* Logo Uploader */}
            <section className="overflow-hidden rounded-[26px] border border-slate-700/70 bg-[#172438] shadow-xl shadow-black/10">
              <div className="border-b border-slate-700/70 bg-[#1b2b42] px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-300">
                    <Camera size={19} />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-white">
                      Shop identity
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Your shop logo
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <label
                  htmlFor="shop-logo"
                  className="group flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-600 bg-[#111d30] text-center transition hover:border-cyan-400/60 hover:bg-cyan-400/5"
                >
                  {currentLogo ? (
                    <img
                      src={currentLogo}
                      alt="Shop logo preview"
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-300 transition group-hover:scale-105">
                        <ImagePlus size={26} />
                      </div>
                      <p className="mt-3 text-sm font-bold text-slate-200">
                        Upload shop logo
                      </p>
                      <p className="mt-1 px-4 text-xs leading-5 text-slate-500">
                        Choose an image from your device
                      </p>
                    </>
                  )}
                </label>

                <input
                  id="shop-logo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoChange}
                  className="sr-only"
                />

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    JPG, PNG, WEBP · Max 5 MB
                  </span>
                  <div className="flex items-center gap-2">
                    {logoFile && (
                      <button
                        type="button"
                        onClick={clearSelectedLogo}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-400/25 bg-rose-400/10 px-2.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-400/20"
                        title="Discard selected file"
                      >
                        <X size={13} />
                        Undo
                      </button>
                    )}
                    <label
                      htmlFor="shop-logo"
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/15 bg-cyan-400/10 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-400/20"
                    >
                      <Upload size={14} />
                      {currentLogo ? 'Change' : 'Browse'}
                    </label>
                  </div>
                </div>

                {logoFile && (
                  <p className="mt-3 break-all rounded-xl border border-teal-400/15 bg-teal-400/5 px-3 py-2 text-xs text-teal-300">
                    Selected: {logoFile.name}
                  </p>
                )}
              </div>
            </section>

            {/* Live Student Card Preview */}
            <section className="overflow-hidden rounded-[26px] border border-slate-700/70 bg-[#142238] shadow-xl shadow-black/15">
              <div className="flex items-center justify-between border-b border-slate-700/70 bg-[#1b2b42] px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
                  <Eye size={14} />
                  Live Student Preview
                </span>
                <span className="rounded-full bg-teal-400/15 px-2.5 py-0.5 text-[10px] font-bold text-teal-200">
                  Real-time
                </span>
              </div>

              <div className="p-4">
                <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#111c2e]">
                  <div className="relative h-32 bg-gradient-to-br from-[#1b334b] to-[#101c2f]">
                    {currentLogo ? (
                      <img
                        src={currentLogo}
                        alt="Preview cover"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-teal-300/60">
                        <Store size={34} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081220] via-transparent to-black/20" />
                    <p className="absolute bottom-2.5 left-3 right-3 truncate text-sm font-extrabold text-white">
                      {shop.name.trim() || 'Your Shop Name'}
                    </p>
                  </div>

                  <div className="space-y-2.5 p-3.5">
                    <p className="line-clamp-2 text-xs leading-5 text-slate-400">
                      {shop.description.trim() ||
                        'Your shop description will appear here for students.'}
                    </p>
                    <div className="space-y-1.5 border-t border-slate-700/60 pt-2.5 text-[11px] text-slate-300">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin size={12} className="shrink-0 text-teal-300" />
                        {shop.location.trim() || 'Campus location'}
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <Clock size={12} className="shrink-0 text-cyan-300" />
                        {shop.opening_hours.trim() || 'Opening hours'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <div className="flex flex-col-reverse gap-4 rounded-[26px] border border-slate-700/70 bg-[#172438] p-5 shadow-xl shadow-black/10 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-sm font-extrabold text-white">
              {shopId
                ? 'Ready to update your shop?'
                : 'Ready to launch your shop?'}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Your information will be saved to your shop profile.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 px-7 py-3 text-sm font-extrabold text-[#071a27] shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:from-cyan-400 hover:to-teal-400 hover:shadow-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : shopId ? (
              <Save size={18} />
            ) : (
              <Plus size={18} />
            )}
            {saving
              ? 'Saving...'
              : shopId
                ? 'Save Changes'
                : 'Create Shop'}
            {!saving && <ArrowUpRight size={17} />}
          </button>
        </div>
      </form>
    </div>
  )
}
