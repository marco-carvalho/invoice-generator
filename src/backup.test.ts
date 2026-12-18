import { describe, expect, test } from 'vitest'
import { backupFileName, parseBackup, serializeDraft } from './backup.ts'
import { DRAFT } from './testing/fixtures.ts'

describe('backups', () => {
  test('round-trips a draft', () => {
    expect(parseBackup(serializeDraft(DRAFT))).toEqual({ kind: 'ok', draft: DRAFT })
  })

  test('rejects text that is not JSON', () => {
    expect(parseBackup('not json')).toEqual({ kind: 'error', message: 'The file is not valid JSON.' })
  })

  test('rejects JSON that is not a draft', () => {
    expect(parseBackup('{"items":[]}')).toEqual({ kind: 'error', message: 'The file is not an invoice backup.' })
  })

  test.each([
    ['2026-007', 'invoice-2026-007.json'],
    [' INV 12/2026 ', 'invoice-INV-12-2026.json'],
    ['', 'invoice-draft.json'],
  ])('names the backup for %j', (number, fileName) => {
    expect(backupFileName({ number })).toBe(fileName)
  })
})
