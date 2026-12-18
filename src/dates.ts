const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000

export type DateParts = { year: number; month: number; day: number }

export type MonthRef = Pick<DateParts, 'year' | 'month'>

export type DayRange = { from: string; to: string }

export type DayShift = { date: string; days: number }

function toUtc({ year, month, day }: DateParts): number {
  return Date.UTC(year, month - 1, day)
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function parseIsoDate(value: string): DateParts | undefined {
  if (!ISO_DATE.test(value)) return undefined
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(toUtc({ year, month, day }))
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return undefined
  return { year, month, day }
}

export function localToday(now: Date): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function daysBetween({ from, to }: DayRange): number | undefined {
  const start = parseIsoDate(from)
  const end = parseIsoDate(to)
  if (!start || !end) return undefined
  return Math.round((toUtc(end) - toUtc(start)) / DAY_MS)
}

export function addDays({ date, days }: DayShift): string {
  const parts = parseIsoDate(date)
  if (!parts) return date
  return new Date(toUtc(parts) + days * DAY_MS).toISOString().slice(0, 10)
}

export function daysInMonth({ year, month }: MonthRef): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}
