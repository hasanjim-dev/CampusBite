
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function BackButton() {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="group mb-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-300 shadow-lg shadow-black/10 transition-all duration-300 hover:border-teal-400/30 hover:bg-teal-400/10 hover:text-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-400/40"
    >
      <ArrowLeft
        size={17}
        className="transition-transform duration-300 group-hover:-translate-x-1"
      />
      <span>Back</span>
    </button>
  )
}
