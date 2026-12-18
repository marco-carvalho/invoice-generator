import { describe, expect, test } from 'vitest'
import { addDays, daysBetween, daysInMonth, localToday, parseIsoDate } from './dates.ts'

describe('parseIsoDate', () => {
  test('reads a calendar date', () => {
    expect(parseIsoDate('2026-12-02')).toEqual({ year: 2026, month: 12, day: 2 })
  })

  test.each(['', '2026-12', '02/12/2026', '2026-02-30', '2026-13-01'])('rejects %j', (value) => {
    expect(parseIsoDate(value)).toBeUndefined()
  })
})

describe('localToday', () => {
  test('formats the local calendar day with padding', () => {
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('daysBetween', () => {
  test('counts calendar days across months', () => {
    expect(daysBetween({ from: '2026-12-28', to: '2027-01-04' })).toBe(7)
  })

  test('is undefined when a date is missing', () => {
    expect(daysBetween({ from: '', to: '2027-01-04' })).toBeUndefined()
    expect(daysBetween({ from: '2026-12-28', to: '' })).toBeUndefined()
  })
})

describe('addDays', () => {
  test('moves across the end of the year', () => {
    expect(addDays({ date: '2026-12-30', days: 5 })).toBe('2027-01-04')
  })

  test('keeps a value that is not a date', () => {
    expect(addDays({ date: '', days: 5 })).toBe('')
  })
})

describe('daysInMonth', () => {
  test.each([
    [2026, 12, 31],
    [2026, 11, 30],
    [2028, 2, 29],
    [2026, 2, 28],
  ])('%i-%i has %i days', (year, month, days) => {
    expect(daysInMonth({ year, month })).toBe(days)
  })
})
