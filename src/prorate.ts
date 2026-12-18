import { daysInMonth, parseIsoDate } from './dates.ts'
import { formatMoney, toCents } from './money.ts'

export type ProrateRequest = { monthlyAmount: number; start: string; end: string }

export type Proration = { amount: number; days: number; daysInMonth: number }

export type ProrateResult = { kind: 'ok'; proration: Proration } | { kind: 'error'; message: string }

export type ProrationDetailsRequest = ProrateRequest & { proration: Proration; currency: string }

export function prorate({ monthlyAmount, start, end }: ProrateRequest): ProrateResult {
  const first = parseIsoDate(start)
  const last = parseIsoDate(end)
  if (!first || !last) return { kind: 'error', message: 'Enter the first and last day of the period.' }
  if (first.year !== last.year || first.month !== last.month) {
    return { kind: 'error', message: 'The period must start and end in the same month.' }
  }
  if (first.day > last.day) return { kind: 'error', message: 'The last day must be on or after the first day.' }
  const days = last.day - first.day + 1
  const total = daysInMonth(first)
  const amount = Math.round((monthlyAmount * days * 100) / total) / 100
  return { kind: 'ok', proration: { amount, days, daysInMonth: total } }
}

export function prorationDetails({ proration, start, end, monthlyAmount, currency }: ProrationDetailsRequest): string {
  const fee = formatMoney({ cents: toCents(monthlyAmount), currency })
  return `Pro rata from ${start} to ${end} (${proration.days} of ${proration.daysInMonth} days of the ${fee} monthly fee)`
}
