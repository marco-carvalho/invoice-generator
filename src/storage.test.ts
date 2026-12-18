import { describe, expect, test, vi } from 'vitest'
import { loadDraft, saveDraft, STORAGE_KEY } from './storage.ts'
import { DRAFT } from './testing/fixtures.ts'

function storageFailure(): never {
  throw new DOMException('Storage is unavailable', 'SecurityError')
}

describe('storage', () => {
  test('round-trips a draft', () => {
    saveDraft(DRAFT)

    expect(loadDraft()).toEqual(DRAFT)
  })

  test('has nothing before the first save', () => {
    expect(loadDraft()).toBeUndefined()
  })

  test.each(['{', '{"number":"1"}'])('ignores a saved value that is not a draft: %j', (raw) => {
    localStorage.setItem(STORAGE_KEY, raw)

    expect(loadDraft()).toBeUndefined()
  })

  test('works without storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(storageFailure)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(storageFailure)

    expect(() => saveDraft(DRAFT)).not.toThrow()
    expect(loadDraft()).toBeUndefined()
  })
})
