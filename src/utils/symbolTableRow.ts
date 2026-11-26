import type { SymbolItem } from '@/api/symbol'
import { formatNumber, formatPercent, formatSubscriptPrice, shortenAddress } from '@/utils/format'

export const SYMBOL_TABLE_DASH = '-'
export const SYMBOL_MARKET_CURVE = 'curve'
export const SYMBOL_MARKET_LAUNCHED = 'launched'

export function hueFromAddress(value?: string): number {
  if (!value) return 190
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash % 360
}

export function displaySymbolName(item: SymbolItem): string {
  const name = item.name || item.symbol || item.token || SYMBOL_TABLE_DASH
  if (name === SYMBOL_TABLE_DASH) return SYMBOL_TABLE_DASH
  return name.startsWith('$') ? name : `$${name}`
}

export function displayCreatorAddress(creator?: string): string {
  if (!creator) return SYMBOL_TABLE_DASH
  return shortenAddress(creator) || SYMBOL_TABLE_DASH
}

function toNum(value?: number | string | null): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** 金额单位：全站币本位 */
export const BNB_UNIT = 'BNB'

/**
 * BNB 总量紧凑数字（不含单位）。
 * 表格表头已标明 BNB 时，单元格用本函数。
 * abs &lt; 1 走统一规则：&lt; 0.0001 用下标零，否则最多小数点后 4 位。
 */
export function formatAmountBnbCompact(value?: number | string | null): string {
  const n = toNum(value)
  if (n == null) return SYMBOL_TABLE_DASH
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${(n / 1_000).toFixed(2)}K`
  if (abs >= 1) return n.toFixed(2)
  if (abs === 0) return '0'
  return formatSubscriptPrice(value)
}

/**
 * BNB 总量展示（含单位）。用于无表头场景：详情行、相似代币、Grid 等。
 * 无效值返回 `-`（不加单位）。
 */
export function formatAmountBnb(value?: number | string | null): string {
  const compact = formatAmountBnbCompact(value)
  if (compact === SYMBOL_TABLE_DASH) return SYMBOL_TABLE_DASH
  return `${compact} ${BNB_UNIT}`
}

/**
 * 总分红 BNB = 已分配累计 + 暂存未分配（紧凑数字，不含单位）。
 */
export function formatTotalDividendsBnbCompact(
  totalDistributed?: number | string | null,
  pendingUndistributed?: number | string | null,
): string {
  const a = toNum(totalDistributed) ?? 0
  const b = toNum(pendingUndistributed) ?? 0
  return formatAmountBnbCompact(a + b)
}

/**
 * 总分红 BNB = 已分配累计 + 暂存未分配（含单位）。
 */
export function formatTotalDividendsBnb(
  totalDistributed?: number | string | null,
  pendingUndistributed?: number | string | null,
): string {
  const compact = formatTotalDividendsBnbCompact(totalDistributed, pendingUndistributed)
  if (compact === SYMBOL_TABLE_DASH) return SYMBOL_TABLE_DASH
  return `${compact} ${BNB_UNIT}`
}

export function formatGraduationProgress(
  value?: number | string | null,
): { text: string; width: number } | null {
  const n = toNum(value)
  if (n == null) return null
  const width = Math.max(0, Math.min(100, n))
  return { text: `${width.toFixed(2)}%`, width }
}

export type ChangeTone = 'up' | 'down' | 'flat'

export function toChangePercentView(value?: number | string | null): {
  text: string
  tone: ChangeTone
} {
  const n = toNum(value)
  if (n == null) return { text: SYMBOL_TABLE_DASH, tone: 'flat' }
  return {
    text: formatPercent(n),
    tone: n > 0 ? 'up' : n < 0 ? 'down' : 'flat',
  }
}

function formatHoldersText(value?: number | string | null): string {
  const n = toNum(value)
  if (n == null) return SYMBOL_TABLE_DASH
  return formatNumber(n, 0)
}

/** 排行榜 / 交易表格共用行数据（数据就绪后预处理，视图只读字段） */
export type SymbolTableRow = {
  token: string
  symbolImage?: string
  hue: number
  nameText: string
  creatorText: string
  priceText: string
  /** 内盘 curve 才展示进度条 */
  isCurve: boolean
  progress: { text: string; width: number } | null
  /** 非 curve 时展示「已毕业」文案（由调用方传入已翻译文案） */
  graduatedText: string | null
  marketCapText: string
  volume24hText: string
  holdersText: string
  liquidityText: string
  change5mText: string
  change5mTone: ChangeTone
  change1hText: string
  change1hTone: ChangeTone
  change4hText: string
  change4hTone: ChangeTone
  change24hText: string
  change24hTone: ChangeTone
}

export function toSymbolTableRow(item: SymbolItem, graduatedLabel: string): SymbolTableRow {
  const isCurve = item.marketType === SYMBOL_MARKET_CURVE
  const change5m = toChangePercentView(item.change5m)
  const change1h = toChangePercentView(item.change1h)
  const change4h = toChangePercentView(item.change4h)
  const change24h = toChangePercentView(item.change24h)
  return {
    token: item.token,
    symbolImage: item.symbolImage,
    hue: hueFromAddress(item.token),
    nameText: displaySymbolName(item),
    creatorText: displayCreatorAddress(item.creator),
    priceText: formatSubscriptPrice(item.currentPrice),
    isCurve,
    progress: isCurve ? formatGraduationProgress(item.graduationProgress) : null,
    graduatedText: isCurve ? null : graduatedLabel,
    marketCapText: formatAmountBnbCompact(item.marketCap),
    volume24hText: formatAmountBnbCompact(item.volume24h),
    holdersText: formatHoldersText(item.holders),
    liquidityText: formatAmountBnbCompact(item.liquidity),
    change5mText: change5m.text,
    change5mTone: change5m.tone,
    change1hText: change1h.text,
    change1hTone: change1h.tone,
    change4hText: change4h.text,
    change4hTone: change4h.tone,
    change24hText: change24h.text,
    change24hTone: change24h.tone,
  }
}
