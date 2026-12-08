import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  MessageSquare,
  ShieldCheck,
  ClipboardList,
  Plus,
  Sparkles,
  FileText,
} from 'lucide-react'
import ComplaintList from '../components/common/ComplaintList'

export default function MyComplaints() {
  return (
    <div className="mx-auto max-w-6xl space-y-7 px-2 pb-12 sm:px-4">
      {/* Top Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/complaints"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#142238] px-4 py-2.5 text-sm font-semibold text-slate-300 shadow-lg shadow-black/10 transition hover:border-cyan-400/35 hover:text-cyan-300"
        >
          <ArrowLeft size={17} />
          Back to Complaints
        </Link>

        <Link
          to="/complaints/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-2.5 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/30 transition hover:brightness-110"
        >
          <Plus size={17} />
          New Complaint
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#101c2e] via-[#142b3c] to-[#172b3a] px-6 py-9 shadow-2xl shadow-black/25 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-bold tracking-wider text-cyan-300">
            <Sparkles size={14} />
            STUDENT DASHBOARD
          </span>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            My Complaints<span className="text-cyan-400">.</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Keep track of the concerns you have reported. Review complaint
            updates, check administrator notes, and stay informed.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-300 backdrop-blur-sm">
              <MessageSquare size={15} className="text-cyan-400" />
              Your submitted reports
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-300 backdrop-blur-sm">
              <ShieldCheck size={15} className="text-teal-400" />
              Administrator updates
            </div>
          </div>
        </div>

        <div className="absolute bottom-7 right-9 hidden h-24 w-24 items-center justify-center rounded-[26px] border border-cyan-300/15 bg-white/[0.05] shadow-xl shadow-black/10 backdrop-blur-sm lg:flex">
          <ClipboardList
            size={48}
            strokeWidth={1.3}
            className="text-cyan-300"
          />
        </div>
      </section>

      {/* Complaint List Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10">
            <FileText size={19} className="text-cyan-400" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">Submitted Reports</h2>
            <p className="text-xs text-slate-400">
              Your complaint history and administrator notes
            </p>
          </div>
        </div>

        <ComplaintList endpoint="/complaints/my-complaints" showHeader={false} />
      </section>
    </div>
  )
}
