import { useId, type ReactNode } from 'react'

const INPUT =
  'rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200'

const LABEL = 'flex flex-col gap-1 text-sm'

const CAPTION = 'font-medium text-slate-700'

type TextFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'date'
}

type TextAreaFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
}

type NumberFieldProps = {
  label: string
  value: number
  onChange: (value: number) => void
}

type SelectFieldProps = {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

function toAmount(text: string): number {
  const value = Number(text)
  return Number.isFinite(value) && value >= 0 ? value : 0
}

type LabeledProps = {
  label: string
  children: (id: string) => ReactNode
}

function Labeled({ label, children }: LabeledProps) {
  const id = useId()
  return (
    <div className={LABEL}>
      <label htmlFor={id} className={CAPTION}>
        {label}
      </label>
      {children(id)}
    </div>
  )
}

export function TextField({ label, value, onChange, type = 'text' }: TextFieldProps) {
  return (
    <Labeled label={label}>
      {(id) => (
        <input id={id} className={INPUT} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </Labeled>
  )
}

export function TextAreaField({ label, value, onChange, rows = 3 }: TextAreaFieldProps) {
  return (
    <Labeled label={label}>
      {(id) => (
        <textarea id={id} className={INPUT} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </Labeled>
  )
}

export function NumberField({ label, value, onChange }: NumberFieldProps) {
  return (
    <Labeled label={label}>
      {(id) => (
        <input
          id={id}
          className={INPUT}
          type="number"
          min={0}
          step="any"
          value={value}
          onChange={(event) => onChange(toAmount(event.target.value))}
        />
      )}
    </Labeled>
  )
}

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <Labeled label={label}>
      {(id) => (
        <select id={id} className={INPUT} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </Labeled>
  )
}

export const FIELDSET = 'flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm'

export const LEGEND = 'px-1 text-sm font-semibold uppercase tracking-wide text-slate-500'

export const BUTTON =
  'inline-flex cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'

export const PRIMARY_BUTTON =
  'inline-flex cursor-pointer items-center justify-center rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-slate-700'
