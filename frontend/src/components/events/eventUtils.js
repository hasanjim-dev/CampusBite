export function parseDateParts(dateValue) {
  if (!dateValue) return null
  const datePart = String(dateValue).split('T')[0]
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(year, month - 1, day)

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null
  }

  return { year, month, day, dateObj: parsed, iso: datePart }
}

export function toIsoDate(dateObj) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatEventDate(dateValue, style = 'long') {
  const parts = parseDateParts(dateValue)
  if (!parts) return 'Date not specified'

  if (style === 'short') {
    return parts.dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return parts.dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatEventTime(timeValue) {
  if (!timeValue) return 'Time not specified'
  const [hourStr, minuteStr] = String(timeValue).split(':')
  const hour = Number(hourStr)
  const minute = Number(minuteStr)
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return 'Time not specified'

  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function timeToMinutes(timeValue) {
  if (!timeValue) return null
  const [h, m] = String(timeValue).split(':').map(Number)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null
  return h * 60 + m
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatDuration(startTime, endTime) {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  if (start === null || end === null || end <= start) return ''

  const diff = end - start
  const hours = Math.floor(diff / 60)
  const mins = diff % 60

  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`
  if (hours > 0) return `${hours}h`
  return `${mins}m`
}

export function getEventStatus(event) {
  const parts = parseDateParts(event?.event_date)
  if (!parts) {
    return { key: 'upcoming', label: 'Scheduled', countdown: '', isPast: false }
  }

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const eventDay = parts.dateObj
  const diffDays = Math.round(
    (eventDay.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diffDays < 0) {
    return {
      key: 'past',
      label: 'Past Event',
      countdown:
        diffDays === -1 ? 'Yesterday' : `${Math.abs(diffDays)} days ago`,
      isPast: true,
    }
  }

  if (diffDays === 0) {
    const nowMinutes = now.getHours() * 60 + now.getMinutes()
    const startMins = timeToMinutes(event.start_time)
    const endMins = timeToMinutes(event.end_time)

    if (
      startMins !== null &&
      endMins !== null &&
      nowMinutes >= startMins &&
      nowMinutes <= endMins
    ) {
      return {
        key: 'live',
        label: 'Live Now',
        countdown: 'Happening right now',
        isPast: false,
      }
    }

    if (endMins !== null && nowMinutes > endMins) {
      return {
        key: 'past',
        label: 'Ended Today',
        countdown: 'Earlier today',
        isPast: true,
      }
    }

    return {
      key: 'today',
      label: 'Today',
      countdown: 'Happening today',
      isPast: false,
    }
  }

  return {
    key: 'upcoming',
    label: diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`,
    countdown: diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`,
    diffDays,
    isPast: false,
  }
}

export function downloadEventIcs(event) {
  const parts = parseDateParts(event?.event_date)
  if (!parts) return false

  const pad = (n) => String(n).padStart(2, '0')
  const dateCompact = `${parts.year}${pad(parts.month)}${pad(parts.day)}`

  const formatIcsDateTime = (timeStr, fallbackHour, fallbackMin) => {
    const mins = timeToMinutes(timeStr)
    const h = mins !== null ? Math.floor(mins / 60) : fallbackHour
    const m = mins !== null ? mins % 60 : fallbackMin
    return `${dateCompact}T${pad(h)}${pad(m)}00`
  }

  const dtStart = formatIcsDateTime(event.start_time, 9, 0)
  const dtEnd = event.end_time
    ? formatIcsDateTime(event.end_time, 17, 0)
    : formatIcsDateTime(
        minutesToTime((timeToMinutes(event.start_time) ?? 9 * 60) + 120),
        11,
        0
      )

  const escapeText = (value) =>
    String(value || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;')

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CampusBite//Campus Events//EN',
    'BEGIN:VEVENT',
    `UID:campusbite-event-${event.id || dateCompact}@campusbite`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeText(event.name || 'CampusBite Event')}`,
    `DESCRIPTION:${escapeText(event.description || '')}`,
    `LOCATION:${escapeText(event.location || 'Campus')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${(event.name || 'campusbite-event')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}.ics`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return true
}
