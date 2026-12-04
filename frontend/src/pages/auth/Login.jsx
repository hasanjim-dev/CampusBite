import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { mountGoogleButton } from '../../utils/googleIdentity'

const homeFor = {
  student: '/',
  shop_owner: '/owner',
  admin: '/admin'
}

export default function Login() {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const googleButtonRef = useRef(null)

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)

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
  }, [loginWithGoogle, navigate])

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4"
      >

        <h1 className="text-2xl font-bold text-center">
          CampusBite
        </h1>

        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
          className="w-full border rounded-lg px-3 py-2"
        />

        <input
          type="password"
          required
          placeholder="Password"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          className="w-full border rounded-lg px-3 py-2"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 text-white py-2 rounded-lg disabled:opacity-60"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-gray-300" />
          <span className="text-sm text-gray-500">OR</span>
          <div className="flex-1 border-t border-gray-300" />
        </div>

        <div
          ref={googleButtonRef}
          className="flex justify-center min-h-10"
        />

        <p className="text-sm text-center">
          New here?{' '}
          <Link to="/register" className="text-orange-500">
            Create account
          </Link>
        </p>

      </form>
    </div>
  )
}
