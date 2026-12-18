import { lineCents, totalCents, type Draft, type Item, type Party } from './invoice.ts'
import { formatAmount, formatMoney, toCents } from './money.ts'

type PartyBlockProps = { title: string; party: Party }

type ItemRowProps = { item: Item; currency: string }

type NoteBlockProps = { title: string; text: string }

const CAPTION = 'mb-1 text-[10px] uppercase tracking-widest text-slate-500'

function PartyBlock({ title, party }: PartyBlockProps) {
  return (
    <div className="flex-1">
      <h2 className={CAPTION}>{title}</h2>
      <p className="font-semibold">{party.name}</p>
      <p className="whitespace-pre-line">{party.address}</p>
      {party.taxId && <p>{`${party.taxIdLabel}: ${party.taxId}`}</p>}
      {party.email && <p>{party.email}</p>}
    </div>
  )
}

function ItemRow({ item, currency }: ItemRowProps) {
  return (
    <tr className="border-b border-slate-200 align-top">
      <td className="py-2.5 pr-2">
        <p>{item.description}</p>
        {item.details && <p className="text-slate-500">{item.details}</p>}
      </td>
      <td className="py-2.5 pl-4 text-right">{item.quantity}</td>
      <td className="py-2.5 pl-4 text-right whitespace-nowrap">
        {formatAmount({ cents: toCents(item.unitPrice), currency })}
      </td>
      <td className="py-2.5 pl-4 text-right whitespace-nowrap">{formatAmount({ cents: lineCents(item), currency })}</td>
    </tr>
  )
}

function NoteBlock({ title, text }: NoteBlockProps) {
  if (text.trim() === '') return null
  return (
    <section className="mb-4 rounded border border-slate-200 px-3.5 py-3">
      <h2 className={CAPTION}>{title}</h2>
      <p className="whitespace-pre-line">{text}</p>
    </section>
  )
}

export function InvoicePreview({ draft }: { draft: Draft }) {
  const meta: readonly (readonly [string, string])[] = [
    ['Invoice number', draft.number],
    ['Date of issue', draft.issueDate],
    ['Due date', draft.dueDate],
    ['Currency', draft.currency],
  ]

  return (
    <article
      aria-label="Invoice preview"
      className="min-h-[297mm] w-[210mm] bg-white p-[18mm] text-[12px] leading-relaxed text-slate-900 shadow-lg print:min-h-0 print:shadow-none"
    >
      <header className="mb-7 flex items-start justify-between">
        <h1 className="text-3xl font-bold tracking-wide">INVOICE</h1>
        <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-right">
          {meta.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </header>
      <div className="mb-7 flex gap-10">
        <PartyBlock title="From" party={draft.issuer} />
        <PartyBlock title="Bill to" party={draft.client} />
      </div>
      <table className="mb-5 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-900 text-[11px] uppercase tracking-wide">
            <th className="py-2 text-left">Description</th>
            <th className="py-2 pl-4 text-right whitespace-nowrap">Qty</th>
            <th className="py-2 pl-4 text-right whitespace-nowrap">Unit price</th>
            <th className="py-2 pl-4 text-right whitespace-nowrap">Amount</th>
          </tr>
        </thead>
        <tbody>
          {draft.items.map((item) => (
            <ItemRow key={item.id} item={item} currency={draft.currency} />
          ))}
        </tbody>
        <tfoot>
          <tr className="text-sm font-bold">
            <td colSpan={3} className="pt-3.5 pr-4 text-right">
              Total due
            </td>
            <td className="pt-3.5 pl-4 text-right whitespace-nowrap">
              {formatMoney({ cents: totalCents(draft.items), currency: draft.currency })}
            </td>
          </tr>
        </tfoot>
      </table>
      <NoteBlock title="Payment details" text={draft.paymentDetails} />
      <NoteBlock title="Notes" text={draft.notes} />
    </article>
  )
}
