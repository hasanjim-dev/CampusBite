
import { useEffect, useState } from 'react'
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
} from 'lucide-react'
import BackButton from '../../components/common/BackButton'
import api from '../../api/axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/api\/?$/, '')

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl
  }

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
    if (!logoFile) {
      setLogoPreview('')
      return
    }

    const preview = URL.createObjectURL(logoFile)
    setLogoPreview(preview)

    return () => URL.revokeObjectURL(preview)
  }, [logoFile])

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const response = await api.get('/shops/my-shop')
        const data = response.data.shop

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
        setLoading(false)
      }
    }

    fetchShop()
  }, [])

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
    event.target.value = ''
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

        setLogoFile(null)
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

        setLogoFile(null)
        toast.success('Your shop has been created successfully.')
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Could not save shop information.'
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

  const currentLogo = logoPreview || getImageUrl(shop.logo_url)

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <BackButton fallback="/owner" />

      <section className="relative isolate overflow-hidden rounded-[30px] border border-slate-700/70 bg-gradient-to-br from-[#172b43] via-[#10243a] to-[#101a30] px-6 py-8 text-white shadow-2xl shadow-black/20 sm:px-9 sm:py-10">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="absolute -bottom-28 right-1/3 -z-10 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-2 text-xs font-bold tracking-wide text-cyan-200">
              <Sparkles size={14} />
              OWNER STUDIO
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {shopId ? 'Manage your shop' : 'Bring your shop online'}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              {shopId
                ? 'Keep your shop profile fresh. Update your details and make it easier for students to discover you.'
                : 'Create your shop profile and introduce your food business to the CampusBite community.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-300" />
                Shop profile
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-300" />
                Contact details
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-300" />
                Brand identity
              </span>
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
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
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
                  className="group flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-600 bg-[#111d30] text-center transition hover:border-cyan-400/60 hover:bg-cyan-400/5"
                >
                  {currentLogo ? (
                    <img
                      src={currentLogo}
                      alt="Shop logo preview"
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-300 transition group-hover:scale-105">
                        <ImagePlus size={29} />
                      </div>
                      <p className="mt-4 text-sm font-bold text-slate-200">
                        Upload shop logo
                      </p>
                      <p className="mt-2 px-4 text-xs leading-5 text-slate-500">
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
                  <label
                    htmlFor="shop-logo"
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/15 bg-cyan-400/10 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-400/20"
                  >
                    <Upload size={14} />
                    {currentLogo ? 'Change' : 'Browse'}
                  </label>
                </div>

                {logoFile && (
                  <p className="mt-3 break-all rounded-xl border border-teal-400/15 bg-teal-400/5 px-3 py-2 text-xs text-teal-300">
                    Selected: {logoFile.name}
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-[26px] border border-teal-400/15 bg-gradient-to-br from-[#153a3b] to-[#172b3d] p-5">
              <div className="flex items-center gap-2 text-teal-300">
                <Sparkles size={17} />
                <h3 className="text-sm font-extrabold">Profile tip</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Use a clear shop logo and accurate contact details. A complete
                profile helps students recognize and connect with your shop.
              </p>
              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-teal-300">
                <CheckCircle2 size={15} />
                Make your shop easy to discover
              </div>
            </section>
          </aside>
        </div>

        <div className="flex flex-col-reverse gap-4 rounded-[26px] border border-slate-700/70 bg-[#172438] p-5 shadow-xl shadow-black/10 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-sm font-extrabold text-white">
              {shopId ? 'Ready to update your shop?' : 'Ready to launch your shop?'}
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
