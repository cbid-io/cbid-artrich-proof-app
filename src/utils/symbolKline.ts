import type { SymbolKlineInterval, SymbolKlineItem } from '@/api/symbol'
import { formatChartPrice, formatPercent } from '@/utils/format'

export const KLINE_INTERVAL_SECONDS: Record<SymbolKlineInterval, number> = {
  '1m': 60,
  '5m': 5 * 60,
  '15m': 15 * 60,
  '1h': 60 * 60,
  '4h': 4 * 60 * 60,
}

/** K 线价格展示：图表 Y 轴 / OHLC 共用，极小数走下标零规则 */
export function formatKlinePrice(value: number): string {
  if (!Number.isFinite(value)) return '-'
  return formatChartPrice(value)
}

export type ChartCandle = {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

function toNum(value?: number | string | null): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** API 蜡烛转图表数据（过滤无效价） */
export function toChartCandles(items: SymbolKlineItem[]): ChartCandle[] {
  const out: ChartCandle[] = []
  for (const item of items) {
    const open = toNum(item.open)
    const high = toNum(item.high)
    const low = toNum(item.low)
    const close = toNum(item.close)
    const volume = toNum(item.volumeBnb) ?? toNum(item.volume) ?? 0
    if (item.time == null || open == null || high == null || low == null || close == null) continue
    out.push({ time: item.time, open, high, low, close, volume })
  }
  return out
}

/**
 * 空桶沿用上一收盘：从首根铺到末根（不延伸到当前墙钟，避免最新成交之后出现长段假 K）。
 * 无成交桶：OHLC = 上一 close，volume = 0。
 */
export function fillKlineGapsCarryForward(
  candles: ChartCandle[],
  interval: SymbolKlineInterval,
): ChartCandle[] {
  if (candles.length === 0) return []
  const step = KLINE_INTERVAL_SECONDS[interval]
  const end = candles[candles.length - 1].time
  const byTime = new Map(candles.map((c) => [c.time, c]))
  let t = candles[0].time
  let lastClose = candles[0].close
  const filled: ChartCandle[] = []

  while (t <= end) {
    const hit = byTime.get(t)
    if (hit) {
      filled.push(hit)
      lastClose = hit.close
    } else {
      filled.push({
        time: t,
        open: lastClose,
        high: lastClose,
        low: lastClose,
        close: lastClose,
        volume: 0,
      })
    }
    t += step
  }

  return filled
}

export type OhlcMetaView = {
  openText: string
  highText: string
  lowText: string
  closeText: string
  changeAbsText: string
  changePctText: string
  tone: 'up' | 'down'
}

/** 将单根蜡烛格式化为 O/H/L/C 展示行（视图只读；价格走 formatChartPrice） */
export function toOhlcMetaView(candle: ChartCandle): OhlcMetaView {
  const change = candle.close - candle.open
  const changePct = candle.open !== 0 ? (change / candle.open) * 100 : 0
  const sign = change > 0 ? '+' : change < 0 ? '-' : ''
  return {
    openText: formatKlinePrice(candle.open),
    highText: formatKlinePrice(candle.high),
    lowText: formatKlinePrice(candle.low),
    closeText: formatKlinePrice(candle.close),
    changeAbsText: `${sign}${formatKlinePrice(Math.abs(change))}`,
    changePctText: formatPercent(changePct),
    tone: candle.close >= candle.open ? 'up' : 'down',
  }
}
