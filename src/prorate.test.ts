import { describe, expect, test } from 'vitest'
import { prorate, prorationDetails } from './prorate.ts'

describe('prorate', () => {
  test('charges the calendar days worked in the month', () => {
    expect(prorate({ monthlyAmount: 7000, start: '2026-12-02', end: '2026-12-31' })).toEqual({
      kind: 'ok',
      proration: { amount: 6774.19, days: 30, daysInMonth: 31 },
    })
  })

  test('charges the full fee for the whole month', () => {
    expect(prorate({ monthlyAmount: 7000, start: '2027-02-01', end: '2027-02-28' })).toEqual({
      kind: 'ok',
      proration: { amount: 7000, days: 28, daysInMonth: 28 },
    })
  })

  test('asks for both days', () => {
    expect(prorate({ monthlyAmount: 7000, start: '2026-12-02', end: '' })).toEqual({
      kind: 'error',
      message: 'Enter the first and last day of the period.',
    })
    expect(prorate({ monthlyAmount: 7000, start: '', end: '2026-12-31' })).toEqual({
      kind: 'error',
      message: 'Enter the first and last day of the period.',
    })
  })

  test.each([
    ['2026-11-20', '2026-12-05'],
    ['2026-12-20', '2027-12-25'],
  ])('rejects a period from %s to %s', (start, end) => {
    expect(prorate({ monthlyAmount: 7000, start, end })).toEqual({
      kind: 'error',
      message: 'The period must start and end in the same month.',
    })
  })

  test('rejects a period that ends before it starts', () => {
    expect(prorate({ monthlyAmount: 7000, start: '2026-12-20', end: '2026-12-02' })).toEqual({
      kind: 'error',
      message: 'The last day must be on or after the first day.',
    })
  })
})

describe('prorationDetails', () => {
  test('explains how the amount was calculated', () => {
    expect(
      prorationDetails({
        proration: { amount: 6774.19, days: 30, daysInMonth: 31 },
        start: '2026-12-02',
        end: '2026-12-31',
        monthlyAmount: 7000,
        currency: 'USD',
      }),
    ).toBe('Pro rata from 2026-12-02 to 2026-12-31 (30 of 31 days of the USD 7,000.00 monthly fee)')
  })
})
