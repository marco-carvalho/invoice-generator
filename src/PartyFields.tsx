import { FIELDSET, LEGEND, TextAreaField, TextField } from './Field.tsx'
import type { Party } from './invoice.ts'

type PartyFieldsProps = {
  legend: string
  party: Party
  onChange: (party: Party) => void
}

export function PartyFields({ legend, party, onChange }: PartyFieldsProps) {
  const set = (key: keyof Party) => (value: string) => onChange({ ...party, [key]: value })

  return (
    <fieldset className={FIELDSET}>
      <legend className={LEGEND}>{legend}</legend>
      <TextField label="Name" value={party.name} onChange={set('name')} />
      <TextAreaField label="Address" value={party.address} onChange={set('address')} />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
        <TextField label="Tax ID label" value={party.taxIdLabel} onChange={set('taxIdLabel')} />
        <TextField label="Tax ID" value={party.taxId} onChange={set('taxId')} />
      </div>
      <TextField label="Email" type="email" value={party.email} onChange={set('email')} />
    </fieldset>
  )
}
