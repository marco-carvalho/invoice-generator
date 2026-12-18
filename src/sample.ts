import { addDays } from './dates.ts'
import type { Draft } from './invoice.ts'

export function createSampleDraft(today: string): Draft {
  return {
    issuer: {
      name: 'Your Company Ltd',
      address: '123 Example Street\nSpringfield\nCountry',
      taxIdLabel: 'Tax ID',
      taxId: '00.000.000/0001-00',
      email: 'billing@example.com',
    },
    client: {
      name: 'Client Inc.',
      address: '456 Market Street, Suite 100\nDenver, CO 80202\nUnited States',
      taxIdLabel: 'Tax ID',
      taxId: '',
      email: '',
    },
    number: '2026-001',
    issueDate: today,
    dueDate: addDays({ date: today, days: 7 }),
    currency: 'USD',
    items: [
      {
        id: 'sample-item',
        description: 'Software development services',
        details: 'Monthly fee',
        quantity: 1,
        unitPrice: 5000,
      },
    ],
    paymentDetails: 'Beneficiary: Your Company Ltd\nBank: Example Bank\nSWIFT/BIC: EXAMPLEXXX\nIBAN: XX00 0000 0000 0000 0000 00',
    notes: 'Thank you for your business.',
  }
}
