import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  UtensilsCrossed,
  GraduationCap,
  Store,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { mountGoogleButton } from '../../utils/googleIdentity'

const homeFor = {
  student: '/',
  shop_owner: '/owner',
  admin: '/admin'
}

export default function Register() {
  const navigate = useNavigate()
  const { loginWithGoogle } = useAuth()
  const googleButtonRef = useRef(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [role, setRole] = useState('student')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (role !== 'student') return

    const handleGoogleResponse = async (response) => {
      if (!response.credential) {
        toast.error('Google authentication failed.')
        return
      }

      setLoading(true)

      try {
        const user = await loginWithGoogle(response.credential)

        toast.success(`Welcome, ${user.name}`)
        navigate(homeFor[user.role] || '/')
      } catch (err) {
        toast.error(
          err.response?.data?.message ||
          'Google registration failed. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    let cleanupButton = () => {}

    const initializeGoogle = () => {
      if (!googleButtonRef.current) return

      cleanupButton = mountGoogleButton(
        googleButtonRef.current,
        handleGoogleResponse,
        {
          theme: 'outline',
          size: 'large',
          width: 320,
          text: 'signup_with',
          shape: 'rectangular'
        }
      )
    }

    const script = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    )

    if (window.google?.accounts?.id) {
      initializeGoogle()
    } else {
      script?.addEventListener('load', initializeGoogle)
    }

    return () => {
      script?.removeEventListener('load', initializeGoogle)
      cleanupButton()
    }
  }, [loginWithGoogle, navigate, role])

  const onSubmit = async (e) => {
    e.preventDefault()

    if (form.password.length < (role === 'shop_owner' ? 8 : 6)) {
      return toast.error(
        role === 'shop_owner'
          ? 'Shop Owner password must be at least 8 characters'
          : 'Password must be at least 6 characters'
      )
    }

    if (
      role === 'shop_owner' &&
      new TextEncoder().encode(form.password).length > 72
    ) {
      return toast.error('Password cannot exceed 72 bytes')
    }

    setLoading(true)

    try {
      const endpoint =
        role === 'shop_owner'
          ? '/auth/register-shop-owner'
          : '/auth/register'

      await api.post(endpoint, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      toast.success(
        role === 'shop_owner'
          ? 'Shop Owner account created successfully!'
          : 'Student account created successfully!'
      )

      navigate('/login')
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07111f] px-4 py-10 text-slate-100">

      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-teal-500/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[450px] w-[450px] rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute right-1/3 top-1/4 h-64 w-64 rounded-full bg-cyan-500/5 blur-[100px]" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-[#0d1b2a]/90 shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-2">

        {/* Left branding panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-500/20 via-[#102b3a] to-[#111b35] p-12 lg:flex">

          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-teal-300/10" />
          <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-teal-300/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/20">
                <UtensilsCrossed size={23} />
              </div>

              <div>
                <h1 className="text-2xl font-black tracking-tight text-white">
                  Campus<span className="text-teal-400">Bite</span>
                </h1>
                <p className="text-xs font-medium tracking-[0.2em] text-slate-400">
                  CAMPUS FOOD COMMUNITY
                </p>
              </div>
            </div>

            <div className="mt-24">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold text-teal-300">
                <Sparkles size={14} />
                Join Our Community
              </div>

              <h2 className="max-w-md text-4xl font-black leading-tight text-white">
                Be part of your campus.
                <span className="block bg-gradient-to-r from-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Start your journey today.
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
                Create your account to explore campus food spots, share
                experiences, and connect with your campus community.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-6">
            <ShieldCheck className="text-teal-400" size={20} />
            <p className="text-xs text-slate-400">
              One community. Great food experiences.
            </p>
          </div>
        </div>

        {/* Registration form */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

          <div className="mb-8 lg:hidden">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/20">
              <UtensilsCrossed size={27} />
            </div>

            <h1 className="mt-4 text-center text-2xl font-black text-white">
              Campus<span className="text-teal-400">Bite</span>
            </h1>
          </div>

          <div className="mb-7">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-teal-400">
              Get Started
            </p>

            <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Join CampusBite and discover your campus food community.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">

            {/* Account type */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-300">
                Register as
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold transition duration-200 ${
                    role === 'student'
                      ? 'border-teal-400/50 bg-teal-400/10 text-teal-300 shadow-lg shadow-teal-500/5'
                      : 'border-white/10 bg-[#081522] text-slate-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <GraduationCap size={19} />
                  Student
                </button>

                <button
                  type="button"
                  onClick={() => setRole('shop_owner')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold transition duration-200 ${
                    role === 'shop_owner'
                      ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300 shadow-lg shadow-cyan-500/5'
                      : 'border-white/10 bg-[#081522] text-slate-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <Store size={18} />
                  Shop Owner
                </button>
              </div>
            </div>

            {/* Full name */}
            <div>
              <label
                htmlFor="register-name"
                className="mb-2 block text-sm font-semibold text-slate-300"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="register-name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#081522] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400/60 focus:ring-4 focus:ring-teal-400/10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
                className="mb-2 block text-sm font-semibold text-slate-300"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="register-email"
                  type="email"
                  required
                  maxLength={150}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#081522] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400/60 focus:ring-4 focus:ring-teal-400/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="register-password"
                className="mb-2 block text-sm font-semibold text-slate-300"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={role === 'shop_owner' ? 8 : 6}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#081522] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400/60 focus:ring-4 focus:ring-teal-400/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-teal-400"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {role === 'shop_owner'
                  ? 'Shop Owner password must contain at least 8 characters.'
                  : 'Password must contain at least 6 characters.'}
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 py-3.5 text-sm font-extrabold text-[#06131d] shadow-lg shadow-teal-500/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading
                ? 'Creating Account...'
                : `Register as ${role === 'shop_owner' ? 'Shop Owner' : 'Student'}`}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>
            
            {role === 'student' && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 border-t border-white/10" />
                  <span className="text-xs text-slate-500">
                    OR CONTINUE WITH
                  </span>
                  <div className="flex-1 border-t border-white/10" />
                </div>

                <div
                  ref={googleButtonRef}
                  className="flex justify-center min-h-10"
                />
              </>
            )}

          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium text-slate-500">
              ALREADY A MEMBER?
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <p className="text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-teal-400 transition hover:text-cyan-300"
            >
              Login
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-slate-600">
            © {new Date().getFullYear()} CampusBite. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}