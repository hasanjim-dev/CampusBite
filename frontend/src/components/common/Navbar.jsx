
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  UtensilsCrossed,
  UserCircle,
  Home,
  Store,
  CalendarDays,
  MessageSquareWarning,
  Bell,
  UserRound,
  LayoutDashboard,
  Settings,
  Users,
  ShieldCheck,
  Heart,
  Sparkles,
  ArrowRight,
  Compass,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const publicLinks = [
  { to: '/', label: 'Reviews', icon: Home },
  { to: '/shops', label: 'Shops', icon: Store },
  { to: '/events', label: 'Events', icon: CalendarDays },
]

const roleLinks = {
  student: [
    { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'My Profile', icon: UserRound },
  ],
  shop_owner: [
    { to: '/owner', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/owner/shop', label: 'Manage Shop', icon: Store },
    { to: '/owner/menu', label: 'Manage Menu', icon: Settings },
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

  const [mobileOpen, setMobileOpen] = useState(false)
  const [shopsMenuOpen, setShopsMenuOpen] = useState(false)

  const links = [
    ...(user
      ? [{ to: '/announcements', label: 'Announcements', icon: Bell }]
      : []),
    ...publicLinks,
    ...(roleLinks[user?.role] || []),
  ]

  const closeMenus = () => {
    setMobileOpen(false)
    setShopsMenuOpen(false)
  }

  const onLogout = async () => {
    await logout()
    closeMenus()
    navigate('/login')
  }

  const navLinkClass = ({ isActive }) =>
    `group relative flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
      isActive
        ? 'border border-teal-400/20 bg-teal-400/10 text-teal-300 shadow-[inset_0_0_18px_rgba(20,184,166,0.05)]'
        : 'border border-transparent text-slate-400 hover:border-slate-700/70 hover:bg-slate-800/70 hover:text-slate-100'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'border-teal-400/20 bg-teal-400/10 text-teal-300'
        : 'border-transparent text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white'
    }`

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-700/60 bg-[#0b1423]/90 shadow-[0_8px_30px_rgba(0,0,0,0.2)] backdrop-blur-2xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-teal-300/20 bg-gradient-to-br from-teal-400 to-teal-700 text-[#052b2a] shadow-[0_8px_24px_rgba(20,184,166,0.18)] transition-all duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <UtensilsCrossed size={22} strokeWidth={2.4} />

            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0b1423] bg-cyan-300">
              <Sparkles size={8} className="text-[#082f35]" />
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[22px] font-black leading-none tracking-[-1px] text-slate-100 transition-colors group-hover:text-teal-300 sm:text-[24px]">
              Campus<span className="text-teal-400">Bite</span>
            </span>

            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="h-[2px] w-4 rounded-full bg-teal-400" />
              <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[1.5px] text-slate-500 sm:text-[10px]">
                Campus Food Community
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-2xl border border-slate-700/60 bg-[#111e30]/90 p-1.5 xl:flex">
          {links.map((link) => {
            const Icon = link.icon

            if (link.to === '/shops') {
              return (
                <div key={link.to} className="group relative">
                  <div className="flex items-center">
                    <NavLink to="/shops" className={navLinkClass}>
                      <Icon size={15} strokeWidth={2.1} />
                      {link.label}
                    </NavLink>

                    {user?.role === 'student' && (
                      <button
                        type="button"
                        onClick={() => setShopsMenuOpen(!shopsMenuOpen)}
                        className="ml-0.5 rounded-lg p-2 text-slate-400 transition hover:bg-slate-700/70 hover:text-teal-300"
                        aria-label="Toggle Shops menu"
                        aria-expanded={shopsMenuOpen}
                      >
                        <ChevronDown
                          size={15}
                          className={`transition-transform duration-300 ${
                            shopsMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {user?.role === 'student' && shopsMenuOpen && (
                    <div className="absolute left-0 top-full z-50 w-64 pt-3">
                      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#142238] p-2 shadow-2xl shadow-black/40">
                        <NavLink
                          to="/favorites"
                          onClick={closeMenus}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                              isActive
                                ? 'bg-teal-400/10 text-teal-300'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-teal-300'
                            }`
                          }
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/15 bg-teal-400/10 text-teal-300">
                            <Heart size={18} />
                          </span>

                          <span className="flex-1">
                            <span className="block">My Favorites</span>
                            <span className="mt-0.5 block text-xs font-normal text-slate-500">
                              Your saved shops
                            </span>
                          </span>

                          <ArrowRight size={15} />
                        </NavLink>
                      </div>
                    </div>
                  )}
                </div>
              )
            }

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={navLinkClass}
              >
                <Icon size={15} strokeWidth={2.1} />
                {link.label}
              </NavLink>
            )
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          {user ? (
            <>
              <div className="flex max-w-44 items-center gap-2.5 rounded-full border border-slate-700/70 bg-[#142238] px-3 py-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-teal-400/20 bg-teal-400/10 text-teal-300">
                  <UserCircle size={19} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-100">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-medium capitalize text-slate-500">
                    {user.role?.replace('_', ' ')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-bold text-slate-200 transition-all duration-200 hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-300"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="group flex items-center gap-2 rounded-xl border border-teal-300/20 bg-gradient-to-r from-teal-500 to-teal-600 px-5 py-3 text-sm font-bold text-[#062c2b] shadow-[0_8px_22px_rgba(20,184,166,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:from-teal-400 hover:to-cyan-500"
              >
                Get Started
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition hover:border-teal-400/40 hover:bg-teal-400/10 hover:text-teal-300 xl:hidden"
          onClick={() => {
            setMobileOpen(!mobileOpen)
            setShopsMenuOpen(false)
          }}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-in-out xl:hidden ${
          mobileOpen
            ? 'grid-rows-[1fr] border-t border-slate-700/70 opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="bg-[#0d1929] px-4 pb-5 pt-4 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-1.5">

              <div className="mb-3 overflow-hidden rounded-2xl border border-teal-400/15 bg-gradient-to-br from-[#142c3d] to-[#17243a] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-300/20 bg-teal-400/10 text-teal-300">
                    <Compass size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-slate-100">
                      Explore CampusBite
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Discover your campus food community
                    </p>
                  </div>
                </div>
              </div>

              {links.map((link) => {
                const Icon = link.icon

                if (link.to === '/shops') {
                  return (
                    <div key={link.to}>
                      <div className="flex items-center gap-2">
                        <NavLink
                          to="/shops"
                          end
                          onClick={closeMenus}
                          className={({ isActive }) =>
                            `flex flex-1 items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                              isActive
                                ? 'border-teal-400/20 bg-teal-400/10 text-teal-300'
                                : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                          }
                        >
                          <Icon size={18} />
                          Shops
                        </NavLink>

                        {user?.role === 'student' && (
                          <button
                            type="button"
                            onClick={() => setShopsMenuOpen(!shopsMenuOpen)}
                            className="rounded-xl border border-slate-700 p-3 text-slate-400 transition hover:border-teal-400/30 hover:bg-teal-400/10 hover:text-teal-300"
                            aria-label="Toggle Shops submenu"
                            aria-expanded={shopsMenuOpen}
                          >
                            <ChevronDown
                              size={18}
                              className={`transition-transform duration-300 ${
                                shopsMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {user?.role === 'student' && shopsMenuOpen && (
                        <NavLink
                          to="/favorites"
                          onClick={closeMenus}
                          className={({ isActive }) =>
                            `ml-5 mt-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                              isActive
                                ? 'bg-teal-400/10 text-teal-300'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-teal-300'
                            }`
                          }
                        >
                          <Heart size={17} />
                          My Favorites
                        </NavLink>
                      )}
                    </div>
                  )
                }

                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={closeMenus}
                    className={mobileLinkClass}
                  >
                    <Icon size={18} />
                    {link.label}
                  </NavLink>
                )
              })}

              <div className="mt-3 border-t border-slate-700/70 pt-4">
                {user ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-[#142238] p-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-teal-400/20 bg-teal-400/10 text-teal-300">
                        <UserCircle size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-100">
                          {user.name}
                        </p>
                        <p className="mt-0.5 text-xs capitalize text-slate-500">
                          {user.role?.replace('_', ' ')}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3.5 text-sm font-bold text-rose-300 transition hover:bg-rose-400/15"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      onClick={closeMenus}
                      className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3.5 text-sm font-bold text-slate-200 transition hover:border-teal-400/30 hover:text-teal-300"
                    >
                      Login
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMenus}
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 px-4 py-3.5 text-sm font-bold text-[#062c2b] shadow-lg shadow-teal-950/30 transition hover:from-teal-400 hover:to-cyan-500"
                    >
                      Get Started
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </div>

              <p className="pt-3 text-center text-[10px] font-semibold tracking-[1.5px] text-slate-600">
                MADE FOR YOUR CAMPUS FOOD COMMUNITY
              </p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
