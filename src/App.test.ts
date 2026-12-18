import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { serializeDraft } from './backup.ts'
import { STORAGE_KEY } from './storage.ts'
import { button, group, openDraft, preview, renderApp, savedDraft } from './testing/app.ts'
import { DRAFT } from './testing/fixtures.ts'

function storageFailure(): never {
  throw new DOMException('Storage is unavailable', 'SecurityError')
}

function field(groupName: string, label: string) {
  return group(groupName).getByLabelText(label, { exact: true })
}

function status() {
  return page.getByRole('status')
}

function jsonFile(text: string): File {
  return new File([text], 'backup.json', { type: 'application/json' })
}

describe('drafts', () => {
  test('starts from the sample invoice', async () => {
    await renderApp()

    await expect.element(preview().getByText('Your Company Ltd')).toBeVisible()
    await expect.element(preview().getByText('USD 5,000.00')).toBeVisible()
    expect(savedDraft().number).toBe('2026-001')
    expect(document.title).toBe('Invoice 2026-001')
  })

  test('restores the saved invoice', async () => {
    await openDraft(DRAFT)

    await expect.element(preview().getByText('Acme Consulting LTDA')).toBeVisible()
    await expect.element(preview().getByText('Tax ID (CNPJ): 12.345.678/0001-90')).toBeVisible()
    await expect.element(preview().getByText('USD 7,274.19')).toBeVisible()
    await expect.element(preview().getByText('6,774.19').first()).toBeVisible()
    await expect.element(preview().getByText(/^EIN/)).not.toBeInTheDocument()
    await expect.element(preview().getByRole('heading', { name: 'Notes' })).not.toBeInTheDocument()
    expect(document.title).toBe('Invoice 2026-007')
  })

  test('falls back to the sample when the saved invoice is broken', async () => {
    localStorage.setItem(STORAGE_KEY, '{"number":"9"}')
    await renderApp()

    await expect.element(preview().getByText('Your Company Ltd')).toBeVisible()
  })

  test('saves every change', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('From', 'Name'), 'Initech LTDA')

    await expect.element(preview().getByText('Initech LTDA')).toBeVisible()
    await expect.poll(() => savedDraft().issuer.name).toBe('Initech LTDA')
  })

  test('keeps working when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(storageFailure)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(storageFailure)
    await renderApp()

    await userEvent.fill(field('From', 'Name'), 'Offline Ltd')

    await expect.element(preview().getByText('Offline Ltd')).toBeVisible()
  })
})

describe('invoice fields', () => {
  test('shows the number, dates and currency', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('Invoice', 'Invoice number'), 'INV-42')
    await userEvent.fill(field('Invoice', 'Date of issue'), '2027-01-25')
    await userEvent.fill(field('Invoice', 'Due date'), '2027-02-01')
    await userEvent.selectOptions(field('Invoice', 'Currency'), 'EUR')

    await expect.element(preview().getByText('INV-42')).toBeVisible()
    await expect.element(preview().getByText('2027-01-25')).toBeVisible()
    await expect.element(preview().getByText('2027-02-01')).toBeVisible()
    await expect.element(preview().getByText('EUR 7,274.19')).toBeVisible()
    expect(document.title).toBe('Invoice INV-42')
  })

  test('keeps the page when Enter is pressed in a field', async () => {
    await openDraft(DRAFT)

    await userEvent.type(field('Invoice', 'Invoice number'), '-B{Enter}')

    await expect.element(field('Invoice', 'Invoice number')).toHaveValue('2026-007-B')
    await expect.element(preview().getByText('2026-007-B')).toBeVisible()
  })

  test('shows the client details', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('Bill to', 'Address'), '9 Elm Street\nAustin, TX')
    await userEvent.fill(field('Bill to', 'Tax ID label'), 'EIN')
    await userEvent.fill(field('Bill to', 'Tax ID'), '46-0000000')
    await userEvent.fill(field('Bill to', 'Email'), 'ap@globex.example')

    await expect.element(preview().getByText(/9 Elm Street/)).toBeVisible()
    await expect.element(preview().getByText('EIN: 46-0000000')).toBeVisible()
    await expect.element(preview().getByText('ap@globex.example')).toBeVisible()
  })

  test('shows the payment details and notes', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('Payment', 'Payment details'), 'IBAN: XX00 1234')
    await userEvent.fill(field('Payment', 'Notes'), 'Services as per agreement')

    await expect.element(preview().getByText('IBAN: XX00 1234')).toBeVisible()
    await expect.element(preview().getByRole('heading', { name: 'Notes' })).toBeVisible()
    await expect.element(preview().getByText('Services as per agreement')).toBeVisible()
  })
})

describe('items', () => {
  test('recalculates the line and the total', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('Item 2', 'Details'), 'Two installments')
    await userEvent.fill(field('Item 2', 'Quantity'), '2')
    await userEvent.fill(field('Item 2', 'Unit price'), '250.5')

    await expect.element(preview().getByText('Two installments')).toBeVisible()
    await expect.element(group('Item 2').getByText('USD 501.00')).toBeVisible()
    await expect.element(preview().getByText('USD 7,275.19')).toBeVisible()
  })

  test('treats a negative number as zero', async () => {
    await openDraft(DRAFT)

    await userEvent.fill(field('Item 2', 'Quantity'), '-3')

    await expect.element(preview().getByText('USD 6,774.19')).toBeVisible()
    await expect.poll(() => savedDraft().items[1].quantity).toBe(0)
  })

  test('adds and removes items', async () => {
    await openDraft(DRAFT)

    await userEvent.click(button('Add item'))
    await userEvent.fill(field('Item 3', 'Description'), 'Travel')
    await userEvent.fill(field('Item 3', 'Unit price'), '100')
    await expect.element(preview().getByText('USD 7,374.19')).toBeVisible()

    await userEvent.click(group('Item 1').getByRole('button', { name: 'Remove' }))

    await expect.element(group('Item 3')).not.toBeInTheDocument()
    await expect.element(field('Item 1', 'Description')).toHaveValue('Contractor Setup Fee')
    await expect.element(preview().getByText('USD 600.00')).toBeVisible()
  })

  test('prorates a monthly fee by calendar days', async () => {
    await openDraft(DRAFT)
    const prorateButton = group('Item 1').getByRole('button', { name: 'Prorate' })

    await userEvent.click(prorateButton)
    await expect.element(prorateButton).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(group('Prorate').getByRole('button', { name: 'Apply' }))
    await expect.element(page.getByRole('alert')).toHaveTextContent('Enter the first and last day of the period.')

    await userEvent.fill(field('Prorate', 'Monthly fee'), '7000')
    await userEvent.fill(field('Prorate', 'First day'), '2026-12-02')
    await userEvent.fill(field('Prorate', 'Last day'), '2026-12-31')
    await userEvent.click(group('Prorate').getByRole('button', { name: 'Apply' }))

    await expect.element(group('Prorate')).not.toBeInTheDocument()
    await expect.element(field('Item 1', 'Unit price')).toHaveValue(6774.19)
    await expect
      .element(field('Item 1', 'Details'))
      .toHaveValue('Pro rata from 2026-12-02 to 2026-12-31 (30 of 31 days of the USD 7,000.00 monthly fee)')
  })

  test('closes the proration without changing the item', async () => {
    await openDraft(DRAFT)
    const prorateButton = group('Item 1').getByRole('button', { name: 'Prorate' })

    await userEvent.click(prorateButton)
    await userEvent.click(prorateButton)

    await expect.element(prorateButton).toHaveAttribute('aria-expanded', 'false')
    await expect.element(group('Prorate')).not.toBeInTheDocument()
    expect(savedDraft()).toEqual(DRAFT)
  })
})

describe('toolbar', () => {
  test('opens the print dialog', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    await openDraft(DRAFT)

    await userEvent.click(button('Print or save as PDF'))

    expect(print).toHaveBeenCalledOnce()
  })

  test('starts the next invoice from today', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2027, 0, 25, 9))
    await openDraft(DRAFT)

    await userEvent.click(button('Next invoice'))

    await expect.element(status()).toHaveTextContent('Started the next invoice.')
    await expect.element(field('Invoice', 'Invoice number')).toHaveValue('2026-008')
    await expect.element(field('Invoice', 'Date of issue')).toHaveValue('2027-01-25')
    await expect.element(field('Invoice', 'Due date')).toHaveValue('2027-01-30')
  })

  test('exports a backup file', async () => {
    const downloads: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download)
    })
    await openDraft(DRAFT)

    await userEvent.click(button('Export backup'))

    await expect.element(status()).toHaveTextContent('Backup exported.')
    expect(downloads).toEqual(['invoice-2026-007.json'])
  })

  test('imports a backup file', async () => {
    await renderApp()

    await userEvent.upload(page.getByLabelText('Import backup'), jsonFile(serializeDraft(DRAFT)))

    await expect.element(status()).toHaveTextContent('Backup imported.')
    await expect.element(preview().getByText('Acme Consulting LTDA')).toBeVisible()
    await expect.poll(savedDraft).toEqual(DRAFT)
  })

  test.each([
    ['not json', 'The file is not valid JSON.'],
    ['{"items":[]}', 'The file is not an invoice backup.'],
  ])('refuses the backup %j', async (text, message) => {
    await openDraft(DRAFT)

    await userEvent.upload(page.getByLabelText('Import backup'), jsonFile(text))

    await expect.element(status()).toHaveTextContent(message)
    expect(savedDraft()).toEqual(DRAFT)
  })

  test('does nothing when no file is picked', async () => {
    await openDraft(DRAFT)

    page.getByLabelText('Import backup').element().dispatchEvent(new Event('change', { bubbles: true }))

    await expect.element(status()).toHaveTextContent('')
    expect(savedDraft()).toEqual(DRAFT)
  })

  test('keeps the invoice when the reset is not confirmed', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    await openDraft(DRAFT)

    await userEvent.click(button('Reset'))

    expect(confirm).toHaveBeenCalledWith('Discard this invoice and start again from the sample?')
    await expect.element(preview().getByText('Acme Consulting LTDA')).toBeVisible()
  })

  test('restores the sample after a confirmed reset', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await openDraft(DRAFT)

    await userEvent.click(button('Reset'))

    await expect.element(status()).toHaveTextContent('Restored the sample invoice.')
    await expect.element(preview().getByText('Your Company Ltd')).toBeVisible()
    await expect.poll(() => savedDraft().issuer.name).toBe('Your Company Ltd')
  })
})
