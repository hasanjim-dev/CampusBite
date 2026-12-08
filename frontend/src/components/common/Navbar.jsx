
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  LogOut,
  UtensilsCrossed,
  UserCircle,
  Home,
  Store,
  CalendarDays,
  MessageSquareWarning,
  Bell,
  BellRing,
  UserRound,
  LayoutDashboard,
  Settings,
  Users,
  ShieldCheck,
  Heart,
  Sparkles,
  ArrowRight,
  Compass,
  ChevronRight,
} from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { getImageUrl } from '../../utils/imageUrl'

const publicLinks = [
  { to: '/', label: 'Reviews', icon: Home },
  { to: '/shops', label: 'Shops', icon: Store },
  { to: '/events', label: 'Events', icon: CalendarDays },
]

const roleLinks = {
  student: [
    { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/notifications', label: 'Notifications', icon: BellRing, showBadge: true },
    { to: '/favorites', label: 'My Favorites', icon: Heart },
    { to: '/profile', label: 'My Profile', icon: UserRound },
  ],
  shop_owner: [
    { to: '/owner', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/owner/shop', label: 'Manage Shop', icon: Store },
    { to: '/owner/menu', label: 'Manage Menu', icon: Settings },
    { to: '/owner/notifications', label: 'Notifications', icon: BellRing, showBadge: true },
    { to: '/owner/complaints', label: 'Complaints', icon: MessageSquareWarning },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/shops', label: 'Manage Shops', icon: Store },
    { to: '/admin/complaints', label: 'Complaints', icon: ShieldCheck },
  ],
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) {
      return undefined
    }

    let active = true

    api
      .get('/notifications/unread-count')
      .then((res) => {
        if (!active) return
        setUnreadCount(Number(res.data?.data?.unread_count || 0))
      })
      .catch(() => {})

    const handleSync = (event) => {
      if (typeof event.detail?.unreadCount === 'number') {
        setUnreadCount(event.detail.unreadCount)
      }
    }

    window.addEventListener('notifications:updated', handleSync)

    return () => {
      active = false
      window.removeEventListener('notifications:updated', handleSync)
    }
  }, [user, location.pathname])

  const generalLinks = [
    ...(user
      ? [{ to: '/announcements', label: 'Announcements', icon: Bell }]
      : []),
    ...publicLinks,
  ]

  const currentRoleLinks = roleLinks[user?.role] || []

  const roleSectionTitle =
    user?.role === 'admin'
      ? 'Admin Panel'
      : user?.role === 'shop_owner'
        ? 'Shop Panel'
        : 'Student Menu'

  const closeMenu = () => {
    setMobileOpen(false)
  }

  const onLogout = async () => {
    try {
      await logout()
      closeMenu()
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const navLinkClass = ({ isActive }) =>
    `group flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
      isActive
        ? 'border-teal-400/20 bg-gradient-to-r from-teal-400/15 to-cyan-400/5 text-teal-300 shadow-[inset_3px_0_0_#2dd4bf]'
        : 'border-transparent text-slate-400 hover:border-slate-700/70 hover:bg-slate-800/70 hover:text-slate-100'
    }`

  const renderNavLink = (link) => {
    const Icon = link.icon

    return (
      <NavLink
        key={link.to}
        to={link.to}
        end={
          link.to === '/' ||
          link.to === '/owner' ||
          link.to === '/admin'
        }
        onClick={closeMenu}
        className={navLinkClass}
      >
        <Icon
          size={18}
          strokeWidth={2}
          className="shrink-0 transition-transform duration-200 group-hover:scale-110"
        />

        <span className="min-w-0 flex-1">{link.label}</span>

        {link.showBadge && unreadCount > 0 && (
          <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-teal-300">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}

        <ChevronRight
          size={14}
          className="shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-60"
        />
      </NavLink>
    )
  }

  const sidebarContent = (
    <>
      <Link
        to="/"
        onClick={closeMenu}
        className="group mb-8 flex shrink-0 items-center gap-3 px-2 pt-2"
      >
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-teal-300/20 bg-gradient-to-br from-teal-400 to-teal-700 text-[#052b2a] shadow-[0_8px_24px_rgba(20,184,166,0.18)] transition duration-300 group-hover:-rotate-6">
          <UtensilsCrossed size={23} strokeWidth={2.4} />

          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0b1423] bg-cyan-300">
            <Sparkles size={8} className="text-[#082f35]" />
          </span>
        </div>

        <div className="min-w-0">
          <p className="whitespace-nowrap text-[23px] font-black leading-none tracking-[-1px] text-slate-100">
            Campus<span className="text-teal-400">Bite</span>
          </p>

          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-[2px] w-4 rounded-full bg-teal-400" />
            <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[1.2px] text-slate-500">
              Campus Food Community
            </span>
          </div>
        </div>
      </Link>

      <div className="mb-3 shrink-0 px-3">
        <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-600">
          {currentRoleLinks.length > 0 ? 'Campus Feed' : 'Main Menu'}
        </p>
      </div>

      <nav className="flex shrink-0 flex-col gap-1.5">
        {generalLinks.map(renderNavLink)}
      </nav>

      {currentRoleLinks.length > 0 && (
        <>
          <div className="mb-3 mt-6 shrink-0 border-t border-slate-800/80 px-3 pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
              {roleSectionTitle}
            </p>
          </div>

          <nav className="flex shrink-0 flex-col gap-1.5">
            {currentRoleLinks.map(renderNavLink)}
          </nav>
        </>
      )}

      <div className="mt-auto shrink-0 pt-6">
        {user?.role !== 'admin' && (
          <div className="mb-4 overflow-hidden rounded-2xl border border-teal-400/10 bg-gradient-to-br from-[#153346] to-[#14243a] p-3.5">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
              <Compass size={18} />
            </div>

            <p className="text-xs font-bold text-slate-200">
              Explore CampusBite
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Discover your campus food community.
            </p>
          </div>
        )}

        {user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-700/70 bg-[#142238] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-teal-400/20 bg-teal-400/10 text-teal-300">
                {user.avatar_url ? (
                  <img
                    src={getImageUrl(user.avatar_url)}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserCircle size={22} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-100">
                  {user.name}
                </p>

                <p className="mt-0.5 text-[10px] capitalize text-slate-500">
                  {user.role?.replace('_', ' ')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm font-bold text-rose-300 transition hover:bg-rose-400/15"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/login"
              onClick={closeMenu}
              className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-3 text-sm font-bold text-slate-200 transition hover:border-teal-400/30 hover:text-teal-300"
            >
              Login
            </Link>

            <Link
              to="/register"
              onClick={closeMenu}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 px-2 py-3 text-sm font-bold text-[#062c2b] transition hover:from-teal-400 hover:to-cyan-500"
            >
              Join Now
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        <p className="mt-5 text-center text-[9px] font-semibold tracking-[1.3px] text-slate-600">
          MADE FOR YOUR CAMPUS
        </p>
      </div>
    </>
  )

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-[270px] flex-col overflow-x-hidden overflow-y-auto overscroll-contain border-r border-slate-700/60 bg-[#0b1423]/95 px-4 py-5 shadow-[8px_0_30px_rgba(0,0,0,0.18)] backdrop-blur-2xl lg:flex">
        {sidebarContent}
      </aside>

      <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between border-b border-slate-700/60 bg-[#0b1423]/95 px-4 shadow-lg backdrop-blur-2xl lg:hidden">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-700 text-[#052b2a]">
            <UtensilsCrossed size={20} />
          </div>

          <span className="text-xl font-black tracking-tight text-slate-100">
            Campus<span className="text-teal-400">Bite</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {(user?.role === 'student' || user?.role === 'shop_owner') && (
            <Link
              to={user.role === 'shop_owner' ? '/owner/notifications' : '/notifications'}
              onClick={closeMenu}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition hover:border-teal-400/40 hover:text-teal-300"
            >
              <BellRing size={19} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-400 px-1 text-[10px] font-black text-[#052424]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition hover:border-teal-400/40 hover:text-teal-300"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[285px] flex-col overflow-x-hidden overflow-y-auto overscroll-contain border-r border-slate-700/70 bg-[#0b1423] px-4 py-5 shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-5 flex shrink-0 items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[1.7px] text-slate-500">
            Navigation
          </span>

          <button
            type="button"
            onClick={closeMenu}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-teal-300"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {sidebarContent}
      </aside>
    </>
  )
}
