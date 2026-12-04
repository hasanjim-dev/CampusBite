
import { Link } from 'react-router-dom'
import {
  MessageSquareWarning,
  Plus,
  ClipboardList,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import ComplaintList from '../components/common/ComplaintList'

export default function Complaints({ showActions = true }) {
  return (
    <div className="min-h-screen bg-[#0b1424] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7 pb-12">

        {/* HERO SECTION */}
        <section className="relative isolate overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-[#192e46] via-[#12243a] to-[#111b30] px-6 py-9 shadow-2xl shadow-black/20 sm:px-10 sm:py-11">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-cyan-300/10" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold tracking-wider text-cyan-300">
              <Sparkles size={14} />
              CAMPUS COMMUNITY VOICE
            </span>

            <div className="mt-5 flex items-center gap-4">
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3.5">
                <MessageSquareWarning
                  size={30}
                  className="text-cyan-300"
                />
              </div>

              <div>
                <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Campus Complaints
                </h1>
                <p className="mt-1 text-sm font-medium text-slate-400">
                  Speak up. Share feedback. Make campus better.
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              A better campus food experience starts with listening. Explore
              public complaints, share your concerns, and help improve the
              quality of campus shops.
            </p>

            <div className="mt-7 flex flex-wrap gap-4 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-teal-400" />
                Community feedback
              </span>
              <span className="flex items-center gap-2">
                <ClipboardList size={16} className="text-cyan-400" />
                Public complaints
              </span>
            </div>
          </div>
        </section>

        {/* STUDENT ACTIONS */}
        {showActions && (
          <section className="grid gap-4 sm:grid-cols-2">

            <Link
              to="/complaints/new"
              className="group relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#123b4a] via-[#104052] to-[#123047] p-6 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-xl hover:shadow-cyan-950/20"
            >
              <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border-[20px] border-cyan-300/10 transition duration-500 group-hover:scale-125" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-teal-400/10 blur-2xl" />

              <div className="relative z-10">
                <div className="mb-5 inline-flex rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-300">
                  <Plus size={25} />
                </div>

                <h2 className="text-xl font-black text-white">
                  Submit a Complaint
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-300">
                  Report a problem or share your concerns about a campus shop.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-cyan-300">
                  Submit now
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>

            <Link
              to="/complaints/my"
              className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-[#172438] p-6 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-teal-400/40 hover:shadow-xl hover:shadow-teal-950/20"
            >
              <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-teal-400/5 transition duration-500 group-hover:scale-125" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-violet-400/5 blur-2xl" />

              <div className="relative z-10">
                <div className="mb-5 inline-flex rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-teal-300">
                  <ClipboardList size={25} />
                </div>

                <h2 className="text-xl font-black text-white">
                  My Complaints
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
                  Track your submitted complaints and check their latest updates.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-300">
                  View my complaints
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>

          </section>
        )}

        {/* PUBLIC COMPLAINTS */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-400">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Community Feedback
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                Public Complaints
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-7 text-slate-400">
                Explore concerns shared by students and stay informed about
                campus shop experiences.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-700/70 bg-[#172438] p-2 shadow-xl shadow-black/10 sm:p-4">
            <ComplaintList
              endpoint="/complaints"
              title="All Complaints"
              subtitle="View public complaints submitted by students across campus shops."
            />
          </div>
        </section>

      </div>
    </div>
  )
}
