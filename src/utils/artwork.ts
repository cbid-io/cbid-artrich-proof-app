/** 安全地把价格值转成 number，非法/空值返回 0 */
export function toPrice(value?: number | string): number {
  if (value == null || value === '') return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 由藏品编号派生一个稳定的色相，用于占位封面配色 */
export function hueFromNumber(number: string): number {
  return number.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360
}

/** 估值展示：min/max 都有则取均值，否则取存在的一个 */
export function formatEstimate(min?: number | string, max?: number | string): number {
  const minN = toPrice(min)
  const maxN = toPrice(max)
  if (minN > 0 && maxN > 0) return (minN + maxN) / 2
  return minN > 0 ? minN : maxN
}

/** 判断字段是否有可展示的值（排除空串与占位符 "—"） */
export function hasDisplayValue(value?: string): boolean {
  if (value == null) return false
  const text = value.trim()
  return text !== '' && text !== '—'
}
