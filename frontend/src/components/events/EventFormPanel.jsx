import {
  CalendarCheck,
  CalendarDays,
  Eye,
  MapPin,
  RefreshCw,
  Type,
  Upload,
  X,
} from 'lucide-react'
import EventDateTimePicker from './EventDateTimePicker'
import EventCard from './EventCard'

const inputClass =
  'w-full rounded-2xl border border-slate-700/80 bg-[#0b1526] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition hover:border-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10'

export default function EventFormPanel({
  formData,
  editingEventId,
  imagePreview,
  hasNewImageFile,
  submitting,
  onInputChange,
  onFieldValue,
  onImageChange,
  onClearNewImage,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="mb-10 rounded-[28px] border border-slate-700/70 bg-gradient-to-br from-[#132034] to-[#0f1a2b] p-5 shadow-2xl shadow-black/25 sm:p-7 lg:p-8">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            Event Management Studio
          </p>
          <h2 className="text-2xl font-extrabold text-white">
            {editingEventId ? 'Edit Event' : 'Create New Event'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {editingEventId
              ? 'Adjust schedule, venue, or visual details below.'
              : 'Easily set the date, time window, venue, and cover photo.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-slate-300 transition hover:border-rose-400/35 hover:text-rose-300"
        >
          <X size={15} />
          Close
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid items-start gap-7 xl:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {/* Name & Location */}
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Type size={14} className="text-cyan-400" />
                  Event Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={onInputChange}
                  maxLength={150}
                  required
                  placeholder="e.g. Winter Campus Food Fest"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <MapPin size={14} className="text-emerald-400" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={onInputChange}
                  maxLength={255}
                  placeholder="e.g. Central Courtyard / TSC Plaza"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Interactive Date & Time Picker */}
            <EventDateTimePicker
              eventDate={formData.event_date}
              startTime={formData.start_time}
              endTime={formData.end_time}
              onChangeDate={(val) => onFieldValue('event_date', val)}
              onChangeStartTime={(val) => onFieldValue('start_time', val)}
              onChangeEndTime={(val) => onFieldValue('end_time', val)}
            />

            {/* Description */}
            <div>
              <label className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
                <span>Description</span>
                <span className="text-[11px] font-medium normal-case text-slate-500">
                  {formData.description.length} characters
                </span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={onInputChange}
                rows={4}
                placeholder="Describe the event highlights, featured stalls, and what students can expect..."
                className={`${inputClass} resize-y leading-6`}
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-300">
                Event Banner Image
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-slate-700 bg-[#0b1526]/70 px-5 py-6 text-center transition hover:border-cyan-400/60 hover:bg-cyan-400/5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-400">
                    <Upload size={20} />
                  </span>
                  <span className="text-sm font-bold text-slate-200">
                    {imagePreview ? 'Replace banner image' : 'Upload event banner'}
                  </span>
                  <span className="text-xs text-slate-500">
                    JPG, PNG or WEBP · Max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreview ? (
                  <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1526]">
                    <img
                      src={imagePreview}
                      alt="Event preview"
                      className="h-full max-h-44 w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-slate-200 backdrop-blur">
                      Preview
                    </span>
                    {hasNewImageFile && (
                      <button
                        type="button"
                        onClick={onClearNewImage}
                        title="Discard selected image"
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-950/85 text-rose-300 transition hover:bg-rose-500/20"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#0b1526]/40 p-5 text-center">
                    <CalendarDays size={28} className="text-slate-600" />
                    <p className="mt-2 text-xs text-slate-500">
                      Optional cover banner will appear here
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Card Preview */}
          <aside className="space-y-3 xl:sticky xl:top-6">
            <div className="flex items-center justify-between rounded-2xl border border-slate-700/70 bg-[#0b1526] px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Eye size={14} />
                Live Event Card Preview
              </span>
              <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200">
                Real-time
              </span>
            </div>

            <EventCard
              event={{
                ...formData,
                previewUrl: imagePreview,
              }}
              isPreview
            />
          </aside>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <p className="text-xs text-slate-400">
            Fields marked with <span className="text-rose-400">*</span> are
            required.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-bold text-slate-300 transition hover:bg-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-7 py-3 text-sm font-extrabold text-[#06202a] shadow-lg shadow-cyan-950/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <CalendarCheck size={17} />
              )}
              {submitting
                ? 'Saving...'
                : editingEventId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>
          </div>
        </div>
      </form>
    </section>
  )
}
