import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  AlertTriangle,
  X,
} from 'lucide-react'
import {
  formatDuration,
  formatEventDate,
  formatEventTime,
  minutesToTime,
  parseDateParts,
  timeToMinutes,
  toIsoDate,
} from './eventUtils'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const QUICK_START_TIMES = [
  { label: '9:00 AM', value: '09:00' },
  { label: '10:00 AM', value: '10:00' },
  { label: '12:00 PM', value: '12:00' },
  { label: '2:00 PM', value: '14:00' },
  { label: '4:00 PM', value: '16:00' },
  { label: '6:00 PM', value: '18:00' },
]
const DURATION_OPTIONS = [
  { label: '+1h', minutes: 60 },
  { label: '+2h', minutes: 120 },
  { label: '+3h', minutes: 180 },
  { label: '+4h', minutes: 240 },
  { label: '+6h', minutes: 360 },
]
const MINUTE_STEPS = ['00', '15', '30', '45']

function parseTime12h(timeValue) {
  if (!timeValue) {
    return { hour12: '', minute: '', period: 'AM' }
  }
  const [hStr, mStr] = String(timeValue).split(':')
  const h24 = Number(hStr)
  const m = Number(mStr)
  if (!Number.isFinite(h24) || !Number.isFinite(m)) {
    return { hour12: '', minute: '', period: 'AM' }
  }
  const period = h24 >= 12 ? 'PM' : 'AM'
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12
  return {
    hour12: String(hour12),
    minute: String(m).padStart(2, '0'),
    period,
  }
}

function buildTime24h(hour12Str, minuteStr, period) {
  const h12 = Number(hour12Str)
  const m = Number(minuteStr)
  if (!Number.isFinite(h12) || !Number.isFinite(m)) return ''
  let h24 = h12 % 12
  if (period === 'PM') h24 += 12
  return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function TimeControl({
  label,
  value,
  onChange,
  accentColor = 'cyan',
  placeholderText = 'Optional',
}) {
  const parsed = parseTime12h(value)
  const isSet = Boolean(value)

  const currentHour = parsed.hour12 || '10'
  const currentMinute = parsed.minute || '00'
  const currentPeriod = parsed.period || 'AM'

  const updatePart = (nextHour, nextMinute, nextPeriod) => {
    onChange(buildTime24h(nextHour, nextMinute, nextPeriod))
  }

  const ringClass =
    accentColor === 'violet'
      ? 'focus:border-violet-400 focus:ring-violet-400/15'
      : 'focus:border-cyan-400 focus:ring-cyan-400/15'

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-[#0b1526] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          <Clock
            size={14}
            className={
              accentColor === 'violet' ? 'text-violet-400' : 'text-cyan-400'
            }
          />
          {label}
        </span>

        {isSet ? (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold text-slate-400 transition hover:bg-white/[0.06] hover:text-rose-300"
          >
            <X size={12} />
            Clear
          </button>
        ) : (
          <span className="text-[11px] font-medium text-slate-500">
            {placeholderText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
        <select
          aria-label={`${label} hour`}
          value={isSet ? currentHour : ''}
          onChange={(e) => {
            if (!e.target.value) {
              onChange('')
              return
            }
            updatePart(e.target.value, currentMinute, currentPeriod)
          }}
          className={`rounded-xl border border-slate-700 bg-[#121f34] px-3 py-2.5 text-sm font-bold text-slate-100 outline-none transition ${ringClass}`}
        >
          <option value="">Hr</option>
          {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((h) => (
            <option key={h} value={h}>
              {h.padStart(2, '0')}
            </option>
          ))}
        </select>

        <span className="text-sm font-black text-slate-500">:</span>

        <select
          aria-label={`${label} minute`}
          value={isSet ? currentMinute : ''}
          onChange={(e) => {
            if (!e.target.value) {
              onChange('')
              return
            }
            updatePart(currentHour, e.target.value, currentPeriod)
          }}
          className={`rounded-xl border border-slate-700 bg-[#121f34] px-3 py-2.5 text-sm font-bold text-slate-100 outline-none transition ${ringClass}`}
        >
          <option value="">Min</option>
          {Array.from({ length: 12 }, (_, idx) =>
            String(idx * 5).padStart(2, '0')
          ).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
          {isSet && !MINUTE_STEPS.includes(currentMinute) && currentMinute % 5 !== 0 && (
            <option value={currentMinute}>{currentMinute}</option>
          )}
        </select>

        <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-[#121f34] p-0.5">
          {['AM', 'PM'].map((period) => {
            const active = isSet && currentPeriod === period
            return (
              <button
                key={period}
                type="button"
                onClick={() =>
                  updatePart(currentHour, currentMinute, period)
                }
                className={`rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? accentColor === 'violet'
                      ? 'bg-violet-500 text-white'
                      : 'bg-cyan-500 text-[#06202a]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {period}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function EventDateTimePicker({
  eventDate,
  startTime,
  endTime,
  onChangeDate,
  onChangeStartTime,
  onChangeEndTime,
}) {
  const [calendarOpen, setCalendarOpen] = useState(false)

  const selectedParts = parseDateParts(eventDate)
  const initialMonthDate = selectedParts?.dateObj || new Date()
  const [viewYear, setViewYear] = useState(initialMonthDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialMonthDate.getMonth())

  const quickDates = useMemo(() => {
    const now = new Date()
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    const addDays = (days) => {
      const d = new Date(base)
      d.setDate(d.getDate() + days)
      return toIsoDate(d)
    }

    const daysUntilSaturday = (6 - base.getDay() + 7) % 7 || 7

    return [
      { label: 'Today', iso: addDays(0) },
      { label: 'Tomorrow', iso: addDays(1) },
      { label: 'This Weekend', iso: addDays(daysUntilSaturday) },
      { label: 'Next Week', iso: addDays(7) },
    ]
  }, [])

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < firstDayOfMonth; i += 1) {
      cells.push(null)
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(viewYear, viewMonth, day)
      cells.push({
        day,
        iso: toIsoDate(dateObj),
      })
    }
    return cells
  }, [viewYear, viewMonth])

  const todayIso = toIsoDate(new Date())
  const startMins = timeToMinutes(startTime)
  const endMins = timeToMinutes(endTime)
  const hasTimeOrderError =
    startMins !== null && endMins !== null && endMins <= startMins
  const durationLabel = formatDuration(startTime, endTime)

  const handleSelectDate = (iso) => {
    onChangeDate(iso)
    const parts = parseDateParts(iso)
    if (parts) {
      setViewYear(parts.year)
      setViewMonth(parts.month - 1)
    }
    setCalendarOpen(false)
  }

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const applyDuration = (minutesToAdd) => {
    const baseMinutes = startMins !== null ? startMins : 10 * 60
    if (startMins === null) {
      onChangeStartTime('10:00')
    }
    const target = Math.min(23 * 60 + 55, baseMinutes + minutesToAdd)
    onChangeEndTime(minutesToTime(target))
  }

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-5 rounded-3xl border border-cyan-400/20 bg-[#0d182b]/90 p-5 shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <CalendarDays size={18} />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Date & Schedule
            </h3>
            <p className="text-xs text-slate-400">
              Pick a quick preset or choose an exact date and time window
            </p>
          </div>
        </div>

        {eventDate && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-1 text-xs font-bold text-teal-200">
            <Sparkles size={12} />
            {formatEventDate(eventDate, 'short')}
          </span>
        )}
      </div>

      {/* Date Quick Presets + Interactive Calendar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Event Date <span className="text-rose-400">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {quickDates.map((preset) => {
              const active = eventDate === preset.iso
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectDate(preset.iso)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-400/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:border-cyan-400/30 hover:text-cyan-200'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <button
            type="button"
            onClick={() => setCalendarOpen((open) => !open)}
            className="flex w-full items-center justify-between rounded-2xl border border-slate-700/80 bg-[#0b1526] px-4 py-3 text-left transition hover:border-cyan-400/40"
          >
            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="text-cyan-400" />
              <div>
                <p className="text-sm font-bold text-white">
                  {eventDate
                    ? formatEventDate(eventDate, 'short')
                    : 'Choose event date'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {calendarOpen
                    ? 'Click a day below to select'
                    : 'Click to open interactive calendar'}
                </p>
              </div>
            </div>

            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-cyan-300">
              {calendarOpen ? 'Hide' : 'Calendar'}
            </span>
          </button>

          <input
            type="date"
            aria-label="Event date input"
            value={eventDate}
            onChange={(e) => handleSelectDate(e.target.value)}
            required
            className="rounded-2xl border border-slate-700/80 bg-[#0b1526] px-4 py-3 text-sm font-semibold text-slate-200 outline-none transition focus:border-cyan-400"
          />
        </div>

        {calendarOpen && (
          <div className="rounded-2xl border border-slate-700/80 bg-[#0a1322] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-sm font-extrabold text-white">
                {monthTitle}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="mb-2 grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-9" />
                }

                const isSelected = eventDate === cell.iso
                const isToday = todayIso === cell.iso

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => handleSelectDate(cell.iso)}
                    className={`flex h-9 items-center justify-center rounded-xl text-xs font-bold transition ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-[#06202a] shadow-md'
                        : isToday
                          ? 'border border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                          : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    {cell.day}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Time Quick Presets + 12h Selectors */}
      <div className="space-y-3 border-t border-white/[0.07] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Quick Start Time
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_START_TIMES.map((slot) => {
              const active = startTime === slot.value
              return (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => onChangeStartTime(slot.value)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-400/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:border-cyan-400/30 hover:text-cyan-200'
                  }`}
                >
                  {slot.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <TimeControl
            label="Start Time"
            value={startTime}
            onChange={onChangeStartTime}
            accentColor="cyan"
          />

          <TimeControl
            label="End Time"
            value={endTime}
            onChange={onChangeEndTime}
            accentColor="violet"
          />
        </div>

        {/* Quick Duration Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-400">
            Quick duration from start time:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => applyDuration(opt.minutes)}
                className="rounded-lg border border-violet-400/25 bg-violet-400/10 px-2.5 py-1 text-[11px] font-bold text-violet-200 transition hover:bg-violet-400/20"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Schedule Summary or Warning */}
      {hasTimeOrderError ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200">
          <AlertTriangle size={16} className="shrink-0 text-rose-400" />
          End time must be later than start time.
        </div>
      ) : (
        (eventDate || startTime) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#0a1322] px-4 py-3 text-xs">
            <span className="font-semibold text-slate-300">
              {eventDate ? formatEventDate(eventDate, 'short') : 'No date yet'}
              {startTime && (
                <>
                  {' '}
                  •{' '}
                  <span className="text-cyan-300">
                    {formatEventTime(startTime)}
                    {endTime ? ` – ${formatEventTime(endTime)}` : ''}
                  </span>
                </>
              )}
            </span>

            {durationLabel && (
              <span className="rounded-full bg-teal-400/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-200">
                Duration: {durationLabel}
              </span>
            )}
          </div>
        )
      )}
    </div>
  )
}
