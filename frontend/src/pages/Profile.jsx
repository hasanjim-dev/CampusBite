
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  User,
  Mail,
  Camera,
  Pencil,
  Save,
  X,
  ArrowLeft,
  LoaderCircle,
  Lock,
  ShieldCheck,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  KeyRound,
  Fingerprint,
  ChevronRight,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { getImageUrl } from '../utils/imageUrl'

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-7 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
        <Icon size={21} />
      </div>
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
    </div>
  )
}

function FormField({
  label,
  icon: Icon,
  value,
  onChange,
  name,
  type = 'text',
  disabled = false,
  placeholder,
  helper,
  maxLength,
  autoComplete,
  minLength,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-300">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          minLength={minLength}
          className={`w-full rounded-xl border py-3.5 text-sm outline-none transition-all ${
            Icon ? 'pl-11' : 'px-4'
          } ${
            disabled
              ? 'cursor-not-allowed border-slate-700/60 bg-slate-900/70 text-slate-500'
              : 'border-slate-700 bg-slate-950/70 text-slate-100 placeholder:text-slate-600 hover:border-teal-500/40 focus:border-teal-400 focus:ring-4 focus:ring-teal-400/10'
          }`}
        />
      </div>

      {helper && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {helper}
        </p>
      )}
    </div>
  )
}

export default function Profile() {
  const navigate = useNavigate()
  const { updateUser } = useAuth()

  const [profile, setProfile] = useState({
    id: '',
    name: '',
    email: '',
    role: '',
    status: '',
    avatar_url: '',
    created_at: '',
  })

  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewImage, setPreviewImage] = useState('')

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [changingPassword, setChangingPassword] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)

  useEffect(() => {
    return () => {
      if (previewImage.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage)
      }
    }
  }, [previewImage])

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true)

      const response = await api.get('/users/me')
      const user = response.data.user

      updateUser(user)

      setProfile({
        id: user.id,
        name: user.name || '',
        email: user.email || '',
        role: user.role || '',
        status: user.status || '',
        avatar_url: user.avatar_url || '',
        created_at: user.created_at || '',
      })
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load profile.'
      )
    } finally {
      setLoading(false)
    }
  }, [updateUser])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const handleChange = (e) => {
    setProfile(current => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG and WEBP images are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile image must be 5 MB or smaller.')
      e.target.value = ''
      return
    }

    setSelectedImage(file)
    setPreviewImage(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!profile.name.trim()) {
      toast.error('Name is required.')
      return
    }

    try {
      setSaving(true)

      const formData = new FormData()
      formData.append('name', profile.name.trim())

      if (selectedImage) {
        formData.append('image', selectedImage)
      }

      const response = await api.put('/users/me', formData)
      const user = response.data.user

      updateUser(user)

      setProfile(current => ({
        ...current,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar_url: user.avatar_url || '',
      }))

      setSelectedImage(null)
      setPreviewImage('')
      setEditing(false)

      toast.success('Profile updated successfully.')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setSelectedImage(null)
    setPreviewImage('')
    fetchProfile()
    setEditing(false)
  }

  const handlePasswordChange = (e) => {
    setPasswordForm(current => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      toast.error('Please fill in all password fields.')
      return
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }

    try {
      setChangingPassword(true)

      const response = await api.put(
        '/users/change-password',
        passwordForm
      )

      toast.success(
        response.data.message || 'Password changed successfully.'
      )

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setShowPasswordForm(false)
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to change password.'
      )
    } finally {
      setChangingPassword(false)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'Not available'

    return parsedDate.toLocaleDateString('en-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formattedRole = profile.role
    ? profile.role
        .replace('_', ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
    : 'CampusBite User'

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10">
          <LoaderCircle
            size={30}
            className="animate-spin text-teal-400"
          />
        </div>

        <p className="mt-5 text-sm font-semibold text-slate-200">
          Loading your profile
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Please wait a moment...
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="group mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-300 shadow-lg shadow-black/10 transition-all hover:border-teal-400/40 hover:bg-teal-400/10 hover:text-teal-300"
      >
        <ArrowLeft
          size={17}
          className="transition-transform group-hover:-translate-x-1"
        />
        Back
      </button>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
            <Sparkles size={13} />
            Account Settings
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-100 sm:text-4xl">
            My Profile<span className="text-teal-400">.</span>
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Manage your personal information and keep your CampusBite
            account up to date.
          </p>
        </div>

        <div className="hidden items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 sm:flex">
          <CheckCircle2 size={17} />
          Account Settings
        </div>
      </div>

      {/* Profile Header */}
      <div className="relative mb-7 overflow-hidden rounded-3xl border border-teal-400/15 bg-slate-900/80 shadow-2xl shadow-black/20">
        <div className="relative h-36 overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-cyan-950 sm:h-48">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 via-transparent to-violet-500/10" />
          <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full border-[35px] border-teal-300/10" />
          <div className="absolute -bottom-32 right-1/4 h-64 w-64 rounded-full border-[30px] border-cyan-300/10" />
          <div className="absolute left-8 top-8 h-24 w-24 rounded-full bg-teal-400/10 blur-2xl" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />

          <div className="absolute right-6 top-6 hidden items-center gap-2 rounded-full border border-teal-300/20 bg-slate-950/40 px-4 py-2 text-xs font-semibold text-teal-100 backdrop-blur-md sm:flex">
            <ShieldCheck size={15} />
            CampusBite Member
          </div>
        </div>

        <div className="px-5 pb-7 sm:px-9">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4 sm:-mt-16">
            <div className="relative">
              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border-[5px] border-slate-900 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 shadow-xl shadow-black/30 sm:h-32 sm:w-32">
                {previewImage || profile.avatar_url ? (
                  <img
                    src={previewImage || getImageUrl(profile.avatar_url)}
                    alt="Profile"
                    className="absolute inset-0 h-full w-full rounded-[23px] object-cover"
                    onError={e => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <User size={52} className="text-teal-300" />
                )}
              </div>

              <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl border-[3px] border-slate-900 bg-emerald-500 text-white shadow-lg">
                <CheckCircle2 size={15} />
              </div>
            </div>

            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-950/30 transition-all hover:-translate-y-0.5 hover:from-teal-500 hover:to-cyan-500"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-950/30 transition hover:bg-teal-500 disabled:opacity-50"
                >
                  {saving ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          <div className="mt-5">
            <h2 className="text-2xl font-black tracking-tight text-slate-100">
              {profile.name || 'CampusBite User'}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {profile.email}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-teal-400/10 px-3.5 py-1.5 text-xs font-bold text-teal-300">
                <ShieldCheck size={14} />
                {formattedRole}
              </span>

              {profile.status && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-bold capitalize text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {profile.status}
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/70 px-3.5 py-1.5 text-xs font-semibold text-slate-400">
                <CalendarDays size={14} />
                Joined {formatDate(profile.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-7">
        {/* Personal Information */}
        <section className="rounded-3xl border border-slate-700/70 bg-slate-900/75 p-5 shadow-xl shadow-black/10 sm:p-8">
          <SectionTitle
            icon={User}
            title="Personal Information"
            description="Your basic account details and personal information."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Full Name"
              icon={User}
              name="name"
              value={profile.name}
              onChange={handleChange}
              disabled={!editing}
              maxLength={100}
              placeholder="Enter your full name"
            />

            <FormField
              label="Email Address"
              icon={Mail}
              value={profile.email}
              disabled
              helper="Your registered email address cannot be changed."
            />

            {editing && (
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Profile Photo
                </label>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-teal-400/40 hover:bg-teal-400/10 hover:text-teal-300">
                    <Camera size={18} className="text-teal-400" />
                    Choose Photo

                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  {selectedImage && (
                    <span className="break-all text-sm text-slate-400">
                      {selectedImage.name}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WEBP. Maximum file size: 5 MB.
                </p>
              </div>
            )}

            <FormField
              label="Account ID"
              icon={Fingerprint}
              value={String(profile.id)}
              disabled
            />

            <FormField
              label="Account Role"
              icon={ShieldCheck}
              value={formattedRole}
              disabled
            />
          </div>

          {editing && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <Sparkles size={17} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-200">
                  Editing your profile
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Update your name or upload a new profile photo.
                  Your email address and account role cannot be edited here.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Password & Security */}
        <section className="overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-900/75 shadow-xl shadow-black/10">
          <div className="p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <SectionTitle
                icon={Lock}
                title="Password & Security"
                description="Protect your account with a strong password."
              />

              <div className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 sm:flex">
                <ShieldCheck size={23} />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-700/70 bg-slate-950/50 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                  <KeyRound size={20} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-200">
                    Account Password
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Change your password to keep your account secure.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowPasswordForm(current => !current)
                }
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-400/25 bg-teal-400/10 px-4 py-2.5 text-sm font-bold text-teal-300 transition hover:border-teal-400/50 hover:bg-teal-400/15"
              >
                <Lock size={16} />
                {showPasswordForm ? 'Close Form' : 'Change Password'}
                <ChevronRight
                  size={16}
                  className={`transition-transform ${
                    showPasswordForm ? 'rotate-90' : ''
                  }`}
                />
              </button>
            </div>

            {showPasswordForm && (
              <form
                onSubmit={handleChangePassword}
                className="mt-6 space-y-5 rounded-2xl border border-teal-400/20 bg-slate-950/60 p-4 sm:p-6"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Update Your Password
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Enter your current password and choose a new one.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FormField
                      label="Current Password"
                      icon={Lock}
                      type="password"
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      autoComplete="current-password"
                      placeholder="Enter current password"
                    />
                  </div>

                  <FormField
                    label="New Password"
                    icon={KeyRound}
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="Minimum 8 characters"
                  />

                  <FormField
                    label="Confirm New Password"
                    icon={ShieldCheck}
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="Confirm new password"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-950/30 transition hover:from-teal-500 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {changingPassword ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    {changingPassword
                      ? 'Updating...'
                      : 'Update Password'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false)
                      setPasswordForm({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                      })
                    }}
                    disabled={changingPassword}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>

                <div className="flex items-start gap-2 border-t border-slate-700 pt-4">
                  <ShieldCheck
                    size={15}
                    className="mt-0.5 shrink-0 text-teal-400"
                  />
                  <p className="text-xs leading-relaxed text-slate-400">
                    After changing your password, the backend asks you
                    to log in again.
                  </p>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>

      <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck size={14} className="text-teal-400" />
        Your account information is managed securely by CampusBite.
      </div>
    </div>
  )
}
