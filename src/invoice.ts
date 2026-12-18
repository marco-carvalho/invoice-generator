import { z } from 'zod'
import { addDays, daysBetween } from './dates.ts'

export const partySchema = z.object({
  name: z.string(),
  address: z.string(),
  taxIdLabel: z.string(),
  taxId: z.string(),
  email: z.string(),
})

export const itemSchema = z.object({
  id: z.string().min(1),
  description: z.string(),
  details: z.string(),
  quantity: z.number().nonnegative(),
  unitPrice: z.number().nonnegative(),
})

export const draftSchema = z.object({
  issuer: partySchema,
  client: partySchema,
  number: z.string(),
  issueDate: z.string(),
  dueDate: z.string(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  items: z.array(itemSchema),
  paymentDetails: z.string(),
  notes: z.string(),
})

export type Party = z.infer<typeof partySchema>

export type Item = z.infer<typeof itemSchema>

export type Draft = z.infer<typeof draftSchema>

export type ItemAmount = Pick<Item, 'quantity' | 'unitPrice'>

export type NextInvoiceRequest = { draft: Draft; today: string }

export function lineCents({ quantity, unitPrice }: ItemAmount): number {
  return Math.round(quantity * unitPrice * 100)
}

export function totalCents(items: readonly ItemAmount[]): number {
  return items.reduce((sum, item) => sum + lineCents(item), 0)
}

export function nextInvoiceNumber(current: string): string {
  const match = /^(.*?)(\d+)$/.exec(current)
  if (match) {
    const [, prefix, digits] = match
    return `${prefix}${String(Number(digits) + 1).padStart(digits.length, '0')}`
  }
  return current === '' ? '1' : `${current}-1`
}

export function startNextInvoice({ draft, today }: NextInvoiceRequest): Draft {
  const gap = daysBetween({ from: draft.issueDate, to: draft.dueDate }) ?? 0
  return {
    ...draft,
    number: nextInvoiceNumber(draft.number),
    issueDate: today,
    dueDate: addDays({ date: today, days: gap }),
  }
}

export function createItem(): Item {
  return { id: crypto.randomUUID(), description: '', details: '', quantity: 1, unitPrice: 0 }
}

export function documentTitle({ number }: Pick<Draft, 'number'>): string {
  const trimmed = number.trim()
  return trimmed === '' ? 'Invoice' : `Invoice ${trimmed}`
}
