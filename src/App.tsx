import { useEffect, useState } from 'react'
import { backupFileName, downloadJson, parseBackup, serializeDraft } from './backup.ts'
import { localToday } from './dates.ts'
import { FIELDSET, LEGEND, SelectField, TextAreaField, TextField } from './Field.tsx'
import { documentTitle, startNextInvoice, type Draft } from './invoice.ts'
import { InvoicePreview } from './InvoicePreview.tsx'
import { ItemsEditor } from './ItemsEditor.tsx'
import { currencyOptions } from './money.ts'
import { PartyFields } from './PartyFields.tsx'
import { createSampleDraft } from './sample.ts'
import { loadDraft, saveDraft } from './storage.ts'
import { Toolbar } from './Toolbar.tsx'

function today(): string {
  return localToday(new Date())
}

function initialDraft(): Draft {
  return loadDraft() ?? createSampleDraft(today())
}

export default function App() {
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const [message, setMessage] = useState('')

  useEffect(() => {
    saveDraft(draft)
    document.title = documentTitle(draft)
  }, [draft])

  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))

  const nextInvoice = () => {
    setDraft((current) => startNextInvoice({ draft: current, today: today() }))
    setMessage('Started the next invoice.')
  }

  const exportBackup = () => {
    downloadJson({ fileName: backupFileName(draft), text: serializeDraft(draft) })
    setMessage('Backup exported.')
  }

  const importBackup = async (file: File) => {
    const result = parseBackup(await file.text())
    if (result.kind === 'error') {
      setMessage(result.message)
      return
    }
    setDraft(result.draft)
    setMessage('Backup imported.')
  }

  const reset = () => {
    if (!window.confirm('Discard this invoice and start again from the sample?')) return
    setDraft(createSampleDraft(today()))
    setMessage('Restored the sample invoice.')
  }

  return (
    <div className="min-h-full bg-slate-100 print:bg-white">
      <Toolbar
        message={message}
        onPrint={() => window.print()}
        onNextInvoice={nextInvoice}
        onExport={exportBackup}
        onImport={importBackup}
        onReset={reset}
      />
      <main className="mx-auto grid max-w-[1400px] items-start gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_auto] print:block print:p-0">
        <form aria-label="Invoice details" className="flex flex-col gap-4 print:hidden" onSubmit={(event) => event.preventDefault()}>
          <p className="text-sm text-slate-600">
            Everything you type stays in this browser. Nothing is sent to a server.
          </p>
          <fieldset className={FIELDSET}>
            <legend className={LEGEND}>Invoice</legend>
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Invoice number" value={draft.number} onChange={(number) => update({ number })} />
              <SelectField
                label="Currency"
                value={draft.currency}
                options={currencyOptions(draft.currency)}
                onChange={(currency) => update({ currency })}
              />
              <TextField label="Date of issue" type="date" value={draft.issueDate} onChange={(issueDate) => update({ issueDate })} />
              <TextField label="Due date" type="date" value={draft.dueDate} onChange={(dueDate) => update({ dueDate })} />
            </div>
          </fieldset>
          <PartyFields legend="From" party={draft.issuer} onChange={(issuer) => update({ issuer })} />
          <PartyFields legend="Bill to" party={draft.client} onChange={(client) => update({ client })} />
          <ItemsEditor items={draft.items} currency={draft.currency} onChange={(items) => update({ items })} />
          <fieldset className={FIELDSET}>
            <legend className={LEGEND}>Payment</legend>
            <TextAreaField
              label="Payment details"
              rows={5}
              value={draft.paymentDetails}
              onChange={(paymentDetails) => update({ paymentDetails })}
            />
            <TextAreaField label="Notes" value={draft.notes} onChange={(notes) => update({ notes })} />
          </fieldset>
        </form>
        <div className="overflow-x-auto xl:sticky xl:top-20 print:overflow-visible">
          <InvoicePreview draft={draft} />
        </div>
      </main>
    </div>
  )
}
