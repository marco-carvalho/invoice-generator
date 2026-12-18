import { useState } from 'react'
import { BUTTON, NumberField, TextField } from './Field.tsx'
import { lineCents, type Item } from './invoice.ts'
import { formatMoney } from './money.ts'
import { ProrateForm, type ProrateApplied } from './ProrateForm.tsx'

type ItemFieldsProps = {
  item: Item
  label: string
  currency: string
  onChange: (item: Item) => void
  onRemove: () => void
}

export function ItemFields({ item, label, currency, onChange, onRemove }: ItemFieldsProps) {
  const [prorating, setProrating] = useState(false)

  const applyProration = ({ unitPrice, details }: ProrateApplied) => {
    onChange({ ...item, quantity: 1, unitPrice, details })
    setProrating(false)
  }

  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-slate-200 p-3">
      <legend className="px-1 text-sm font-medium text-slate-700">{label}</legend>
      <TextField label="Description" value={item.description} onChange={(description) => onChange({ ...item, description })} />
      <TextField label="Details" value={item.details} onChange={(details) => onChange({ ...item, details })} />
      <div className="grid grid-cols-3 items-end gap-3">
        <NumberField label="Quantity" value={item.quantity} onChange={(quantity) => onChange({ ...item, quantity })} />
        <NumberField label="Unit price" value={item.unitPrice} onChange={(unitPrice) => onChange({ ...item, unitPrice })} />
        <p className="pb-1.5 text-right text-sm text-slate-700">
          <span className="sr-only">Amount </span>
          <output>{formatMoney({ cents: lineCents(item), currency })}</output>
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className={BUTTON}
          aria-expanded={prorating}
          onClick={() => setProrating((open) => !open)}
        >
          Prorate
        </button>
        <button type="button" className={BUTTON} onClick={onRemove}>
          Remove
        </button>
      </div>
      {prorating && <ProrateForm currency={currency} onApply={applyProration} />}
    </fieldset>
  )
}
