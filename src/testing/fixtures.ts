import type { Draft } from '../invoice.ts'

export const DRAFT: Draft = {
  issuer: {
    name: 'Acme Consulting LTDA',
    address: 'Rua Exemplo, 100\nCuritiba, PR, 80000-000\nBrazil',
    taxIdLabel: 'Tax ID (CNPJ)',
    taxId: '12.345.678/0001-90',
    email: 'acme@example.com',
  },
  client: {
    name: 'Globex Inc.',
    address: '1 Main Street\nDenver, CO 80202\nUnited States',
    taxIdLabel: 'EIN',
    taxId: '',
    email: '',
  },
  number: '2026-007',
  issueDate: '2026-12-18',
  dueDate: '2026-12-23',
  currency: 'USD',
  items: [
    { id: 'services', description: 'Software development services', details: 'December 2026', quantity: 1, unitPrice: 6774.19 },
    { id: 'setup', description: 'Contractor Setup Fee', details: '', quantity: 1, unitPrice: 500 },
  ],
  paymentDetails: 'Bank: Example Bank\nSWIFT/BIC: EXAMPLEXXX',
  notes: '',
}
