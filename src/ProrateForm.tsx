import { useState } from 'react'
import { BUTTON, NumberField, TextField } from './Field.tsx'
import { prorate, prorationDetails } from './prorate.ts'

export type ProrateApplied = { unitPrice: number; details: string }

type ProrateFormProps = {
  currency: string
  onApply: (applied: ProrateApplied) => void
}

export function ProrateForm({ currency, onApply }: ProrateFormProps) {
  const [monthlyAmount, setMonthlyAmount] = useState(0)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [error, setError] = useState('')

  const apply = () => {
    const result = prorate({ monthlyAmount, start, end })
    if (result.kind === 'error') {
      setError(result.message)
      return
    }
    const details = prorationDetails({ proration: result.proration, start, end, monthlyAmount, currency })
    onApply({ unitPrice: result.proration.amount, details })
  }

  return (
    <div role="group" aria-label="Prorate" className="flex flex-col gap-3 rounded-md bg-slate-50 p-3">
      <p className="text-xs text-slate-600">
        Charge part of a monthly fee by calendar days. The period must be inside one month.
      </p>
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Monthly fee" value={monthlyAmount} onChange={setMonthlyAmount} />
        <TextField label="First day" type="date" value={start} onChange={setStart} />
        <TextField label="Last day" type="date" value={end} onChange={setEnd} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <div>
        <button type="button" className={BUTTON} onClick={apply}>
          Apply
        </button>
      </div>
    </div>
  )
}
