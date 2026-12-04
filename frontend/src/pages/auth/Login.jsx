
import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  UtensilsCrossed,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { mountGoogleButton } from '../../utils/googleIdentity'

const homeFor = {
  student: '/',
  shop_owner: '/owner',
  admin: '/admin',
}

export default function Login() {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const googleButtonRef = useRef(null)

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Initialize Google Sign-In
  useEffect(() => {
    let cleanupButton = () => {}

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
            'Google login failed. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        return
      }

      cleanupButton = mountGoogleButton(
        googleButtonRef.current,
        handleGoogleResponse,
        {
          theme: 'outline',
          size: 'large',
          width: 320,
          text: 'continue_with',
          shape: 'rectangular',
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
  }, [loginWithGoogle, navigate])

  // Email and password login
  const onSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)

    try {
      const user = await login(form.email, form.password)

      toast.success(`Welcome, ${user.name}`)
      navigate(homeFor[user.role] || '/')
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Login failed. Please try again.'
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
                Welcome to CampusBite
              </div>

              <h2 className="max-w-md text-4xl font-black leading-tight text-white">
                Discover great food.
                <span className="block bg-gradient-to-r from-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Share your experience.
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
                Explore campus food spots, discover student reviews, and stay
                connected with your campus food community.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-6">
            <ShieldCheck className="text-teal-400" size={20} />
            <p className="text-xs text-slate-400">
              Your campus food community, all in one place.
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

          {/* Mobile branding */}
          <div className="mb-9 lg:hidden">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/20">
              <UtensilsCrossed size={27} />
            </div>

            <h1 className="mt-4 text-center text-2xl font-black text-white">
              Campus<span className="text-teal-400">Bite</span>
            </h1>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-teal-400">
              Welcome Back
            </p>

            <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Enter your credentials to continue exploring CampusBite.
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={onSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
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
                  id="email"
                  type="email"
                  required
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
                htmlFor="password"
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
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 py-3.5 text-sm font-extrabold text-[#06131d] shadow-lg shadow-teal-500/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? 'Logging in...' : 'Login to CampusBite'}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Google Sign-In */}
          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium text-slate-500">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div
            ref={googleButtonRef}
            className="flex min-h-10 justify-center"
          />

          {/* Register Link Divider */}
          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium text-slate-500">
              NEW TO CAMPUSBITE?
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Register Link */}
          <Link
            to="/register"
            className="flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] py-3.5 text-sm font-bold text-slate-300 transition hover:border-teal-400/40 hover:bg-teal-400/5 hover:text-teal-300"
          >
            Create an account
          </Link>

          {/* Copyright */}
          <p className="mt-8 text-center text-xs text-slate-600">
            © {new Date().getFullYear()} CampusBite. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
