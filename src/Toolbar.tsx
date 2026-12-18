import type { ChangeEvent } from 'react'
import { BUTTON, PRIMARY_BUTTON } from './Field.tsx'

type ToolbarProps = {
  message: string
  onPrint: () => void
  onNextInvoice: () => void
  onExport: () => void
  onImport: (file: File) => void
  onReset: () => void
}

export function Toolbar({ message, onPrint, onNextInvoice, onExport, onImport, onReset }: ToolbarProps) {
  const importFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files!.item(0)
    event.target.value = ''
    if (file) onImport(file)
  }

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-6 py-3">
        <h1 className="mr-auto text-base font-semibold text-slate-900">Invoice generator</h1>
        <p role="status" className="text-sm text-slate-600">
          {message}
        </p>
        <button type="button" className={BUTTON} onClick={onNextInvoice}>
          Next invoice
        </button>
        <button type="button" className={BUTTON} onClick={onExport}>
          Export backup
        </button>
        <label className={BUTTON}>
          Import backup
          <input type="file" accept="application/json,.json" className="sr-only" onChange={importFile} />
        </label>
        <button type="button" className={BUTTON} onClick={onReset}>
          Reset
        </button>
        <button type="button" className={PRIMARY_BUTTON} onClick={onPrint}>
          Print or save as PDF
        </button>
      </div>
    </header>
  )
}
