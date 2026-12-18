import { createElement } from 'react'
import { page } from 'vitest/browser'
import { render, type RenderResult } from 'vitest-browser-react'
import App from '../App.tsx'
import type { Draft } from '../invoice.ts'
import { STORAGE_KEY } from '../storage.ts'

export function renderApp(): Promise<RenderResult> {
  return render(createElement(App))
}

export function openDraft(draft: Draft): Promise<RenderResult> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  return renderApp()
}

export function savedDraft(): Draft {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Draft
}

export function preview() {
  return page.getByRole('article', { name: 'Invoice preview' })
}

export function group(name: string) {
  return page.getByRole('group', { name, exact: true })
}

export function button(name: string) {
  return page.getByRole('button', { name, exact: true })
}
