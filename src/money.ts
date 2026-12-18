export type Money = { cents: number; currency: string }

function currencyFormat(currency: string): Intl.NumberFormat {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code' })
}

export function toCents(value: number): number {
  return Math.round(value * 100)
}

export function formatMoney({ cents, currency }: Money): string {
  return currencyFormat(currency).format(cents / 100).replace(/\s/g, ' ')
}

export function formatAmount({ cents, currency }: Money): string {
  return currencyFormat(currency)
    .formatToParts(cents / 100)
    .filter((part) => part.type !== 'currency' && part.type !== 'literal')
    .map((part) => part.value)
    .join('')
}

export function currencyOptions(selected: string): string[] {
  const supported = Intl.supportedValuesOf('currency')
  return supported.includes(selected) ? supported : [selected, ...supported]
}
