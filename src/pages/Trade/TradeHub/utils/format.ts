import { formatNumber } from '@/utils/format'

export function toFiniteNumber(value?: number | string | null): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export function formatQtyOrDash(value?: number | string | null): string {
  const n = toFiniteNumber(value)
  if (n == null) return '-'
  return formatNumber(n)
}
