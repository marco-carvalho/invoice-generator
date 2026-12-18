import { draftSchema, type Draft } from './invoice.ts'

export type BackupResult = { kind: 'ok'; draft: Draft } | { kind: 'error'; message: string }

export type TextDownload = { fileName: string; text: string }

export function serializeDraft(draft: Draft): string {
  return `${JSON.stringify(draft, null, 2)}\n`
}

export function parseBackup(text: string): BackupResult {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return { kind: 'error', message: 'The file is not valid JSON.' }
  }
  const parsed = draftSchema.safeParse(value)
  if (!parsed.success) return { kind: 'error', message: 'The file is not an invoice backup.' }
  return { kind: 'ok', draft: parsed.data }
}

export function backupFileName({ number }: Pick<Draft, 'number'>): string {
  const slug = number.trim().replace(/[^\w.-]+/g, '-')
  return `invoice-${slug === '' ? 'draft' : slug}.json`
}

export function downloadJson({ fileName, text }: TextDownload): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
