import { describe, expect, test } from 'vitest'
import { createItem, documentTitle, lineCents, nextInvoiceNumber, startNextInvoice, totalCents } from './invoice.ts'
import { DRAFT } from './testing/fixtures.ts'

describe('amounts', () => {
  test('rounds each line to the cent', () => {
    expect(lineCents({ quantity: 3, unitPrice: 33.333 })).toBe(10000)
  })

  test('adds the lines', () => {
    expect(totalCents(DRAFT.items)).toBe(727419)
    expect(totalCents([])).toBe(0)
  })
})

describe('nextInvoiceNumber', () => {
  test.each([
    ['2026-001', '2026-002'],
    ['INV-099', 'INV-100'],
    ['7', '8'],
    ['A-9', 'A-10'],
    ['DRAFT', 'DRAFT-1'],
    ['', '1'],
  ])('%j becomes %j', (current, next) => {
    expect(nextInvoiceNumber(current)).toBe(next)
  })
})

describe('startNextInvoice', () => {
  test('moves the number and keeps the payment term', () => {
    expect(startNextInvoice({ draft: DRAFT, today: '2027-01-25' })).toEqual({
      ...DRAFT,
      number: '2026-008',
      issueDate: '2027-01-25',
      dueDate: '2027-01-30',
    })
  })

  test('makes the invoice due today when the old dates are missing', () => {
    const draft = { ...DRAFT, dueDate: '' }

    expect(startNextInvoice({ draft, today: '2027-01-25' })).toMatchObject({ issueDate: '2027-01-25', dueDate: '2027-01-25' })
  })
})

describe('createItem', () => {
  test('starts empty with a unique id', () => {
    const first = createItem()

    expect(first).toMatchObject({ description: '', details: '', quantity: 1, unitPrice: 0 })
    expect(createItem().id).not.toBe(first.id)
  })
})

describe('documentTitle', () => {
  test('names the PDF after the invoice number', () => {
    expect(documentTitle({ number: ' 2026-007 ' })).toBe('Invoice 2026-007')
    expect(documentTitle({ number: '  ' })).toBe('Invoice')
  })
})
