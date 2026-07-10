export const DEFAULT_CURRENCY = 'MAD'

export const CURRENCY_SYMBOLS = {
  MAD: 'DH',
  USD: '$',
  EUR: '€',
  GBP: '£',
  SAR: 'ر.س',
  AED: 'د.إ',
}

export function normalizeCurrency(currency) {
  const normalized = String(currency || DEFAULT_CURRENCY).trim().toUpperCase()
  return normalized || DEFAULT_CURRENCY
}

export function currencySymbol(currency) {
  const normalized = normalizeCurrency(currency)
  return CURRENCY_SYMBOLS[normalized] || normalized
}

export function formatMoney(value, currency = DEFAULT_CURRENCY) {
  const amount = Number(value || 0)
  return `${amount.toFixed(2)} ${currencySymbol(currency)}`
}

export function formatCompactMoney(value, currency = DEFAULT_CURRENCY) {
  const amount = Number(value || 0)
  return `${currencySymbol(currency)}${amount.toLocaleString('en-US')}`
}
