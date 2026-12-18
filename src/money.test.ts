import { describe, expect, test } from 'vitest'
import { currencyOptions, formatAmount, formatMoney, toCents } from './money.ts'

describe('toCents', () => {
  test('rounds to the nearest cent', () => {
    expect(toCents(6774.194)).toBe(677419)
    expect(toCents(0.1 + 0.2)).toBe(30)
  })
})

describe('formatMoney', () => {
  test('shows the currency code before the amount', () => {
    expect(formatMoney({ cents: 727419, currency: 'USD' })).toBe('USD 7,274.19')
  })

  test('follows the decimals of the currency', () => {
    expect(formatMoney({ cents: 1234500, currency: 'JPY' })).toBe('JPY 12,345')
  })
})

describe('formatAmount', () => {
  test('drops the currency code', () => {
    expect(formatAmount({ cents: 677419, currency: 'USD' })).toBe('6,774.19')
  })

  test('keeps the sign of a negative amount', () => {
    expect(formatAmount({ cents: -50000, currency: 'EUR' })).toBe('-500.00')
  })
})

describe('currencyOptions', () => {
  test('lists the currencies the browser supports', () => {
    expect(currencyOptions('BRL')).toEqual(expect.arrayContaining(['BRL', 'EUR', 'USD']))
  })

  test('keeps a selected code the browser does not list', () => {
    expect(currencyOptions('XYZ')[0]).toBe('XYZ')
  })
})
