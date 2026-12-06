import DateHandler from "./DateHandler"

type Reading = { date: Date, odometer: number }
type OdometerField = { date?: string, odometer?: string | number }
type Measure = { distance: number }

const DAY = 86400000
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const daysBetween = (from: Date, to: Date) => Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY)

// Every record with an odometer, oldest first. A reading lower than one before it is a typo or a reset: skipped.
// Records with the same reading (a fill-up and a service on one visit) count as one log, dated by the latest
export const BuildReadings = (lists: (OdometerField[] | undefined)[]): Reading[] => {
  const readings = lists.flatMap((list) => Array.isArray(list) ? list : [])
    .map((record) => ({ date: record?.date ? DateHandler(record.date, true) as Date : null, odometer: Number(record?.odometer) }))
    .filter((reading): reading is Reading => !!reading.date && !isNaN(reading.date.getTime()) && reading.odometer > 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.odometer - b.odometer)

  const logs: Reading[] = []
  for (const reading of readings) {
    const previous = logs[logs.length - 1]
    if (previous && reading.odometer < previous.odometer) continue
    if (previous && reading.odometer === previous.odometer) logs[logs.length - 1] = reading
    else logs.push(reading)
  }
  return logs
}

// Last reading in the period minus the last one before it (or the first one inside it). Null when one reading can't measure anything
const measure = (readings: Reading[], start: Date, end: Date): Measure | null => {
  let before: Reading | undefined, first: Reading | undefined, last: Reading | undefined
  for (const reading of readings) {
    if (reading.date < start) before = reading
    else if (reading.date < end) { first ??= reading; last = reading }
  }
  const base = before ?? first
  if (!last || !base || (!before && first === last)) return null
  return { distance: last.odometer - base.odometer }
}

export type DriveStats = {
  lastDays?: { distance: number, change: number | null, bars: number[] }
  sinceLastLog?: { distance: number, daysAgo: number, dots: number[], stale: boolean }
}

const STALE_DAYS = 60

export const ComputeDriveStats = (readings: Reading[], now = new Date()): DriveStats => {
  const stats: DriveStats = {}
  if (!readings.length) return stats
  const tomorrow = addDays(now, 1)
  const latest = readings[readings.length - 1]
  const daysSinceLatest = daysBetween(latest.date, now)

  // Rolling 30 days: readings come with fill-ups every few weeks, so a calendar month would sit at 0 until the first one
  const windowStart = addDays(now, -29)
  const current = measure(readings, windowStart, tomorrow)
  if (current) {
    const previous = measure(readings, addDays(windowStart, -30), windowStart)
    // Six 30-day periods ending today: the last bar is the value shown
    const bars = Array.from({ length: 6 }, (_, i) => {
      const start = addDays(windowStart, (i - 5) * 30)
      return measure(readings, start, addDays(start, 30))?.distance ?? 0
    })
    stats.lastDays = {
      distance: current.distance,
      change: previous?.distance ? Math.round((current.distance - previous.distance) / previous.distance * 100) : null,
      bars,
    }
  }

  if (readings.length >= 2) {
    const recent = readings.slice(-5)
    const span = latest.date.getTime() - recent[0].date.getTime()
    stats.sinceLastLog = {
      distance: latest.odometer - readings[readings.length - 2].odometer,
      daysAgo: daysSinceLatest,
      // Position of each log between the oldest and the newest of the five
      dots: recent.map((reading) => span ? (reading.date.getTime() - recent[0].date.getTime()) / span : 1),
      stale: daysSinceLatest > STALE_DAYS,
    }
  }

  return stats
}

export type WorkType = "service" | "repair" | "upgrade"
type WorkField = { date?: string, description?: string }

// The newest service, repair or upgrade, and the five newest placed between the oldest and the newest of them
export const ComputeLastWork = (lists: Record<WorkType, WorkField[] | undefined>, now = new Date()) => {
  const jobs = (Object.keys(lists) as WorkType[])
    .flatMap((type) => (Array.isArray(lists[type]) ? lists[type]! : []).map((record) => ({ type, description: record?.description?.trim() ?? "", date: record?.date ? DateHandler(record.date, true) as Date : null })))
    .filter((job): job is { type: WorkType, description: string, date: Date } => !!job.date && !isNaN(job.date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
  if (!jobs.length) return undefined

  const recent = jobs.slice(-5)
  const last = recent[recent.length - 1]
  const span = last.date.getTime() - recent[0].date.getTime()
  return {
    type: last.type,
    description: last.description,
    daysAgo: daysBetween(last.date, now),
    dots: recent.map((job) => ({ type: job.type, x: span ? (job.date.getTime() - recent[0].date.getTime()) / span : 1 })),
  }
}

type FuelField = { date?: string, cost?: string | number, fuelConsumed?: string | number }

export type FuelStats = {
  // Price per litre or gallon of the last fill and the ones before it, oldest first
  price?: { value: number, change: number, prices: number[], date: Date, since: Date, stale: boolean }
  rhythm?: { days: number, gaps: number[], next: Date | null, daysAgo: number }
}

export const ComputeFuelStats = (records: FuelField[] | undefined, now = new Date()): FuelStats => {
  const stats: FuelStats = {}
  const fills = (records ?? [])
    .map((record) => ({ date: record?.date ? DateHandler(record.date, true) as Date : null, cost: Number(record?.cost), volume: Number(record?.fuelConsumed) }))
    .filter((fill): fill is { date: Date, cost: number, volume: number } => !!fill.date && !isNaN(fill.date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  // Last fill against the average of up to seven before it
  const priced = fills.filter((fill) => fill.cost > 0 && fill.volume > 0).slice(-8)
  if (priced.length >= 2) {
    const prices = priced.map((fill) => fill.cost / fill.volume)
    const last = prices[prices.length - 1]
    const average = prices.slice(0, -1).reduce((sum, price) => sum + price, 0) / (prices.length - 1)
    stats.price = { value: last, change: Math.round((last - average) / average * 100), prices, date: priced[priced.length - 1].date, since: priced[0].date, stale: daysBetween(priced[priced.length - 1].date, now) > STALE_DAYS }
  }

  // Average gap between the last seven fill-up days; two fills on one day count once
  const days = [...new Set(fills.map((fill) => startOfDay(fill.date).getTime()))].slice(-7)
  if (days.length >= 3) {
    const gaps = days.slice(1).map((day, i) => Math.round((day - days[i]) / DAY))
    const average = Math.max(Math.round(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length), 1)
    const last = new Date(days[days.length - 1])
    const next = addDays(last, average)
    stats.rhythm = { days: average, gaps, next: next >= startOfDay(now) ? next : null, daysAgo: daysBetween(last, now) }
  }

  return stats
}
