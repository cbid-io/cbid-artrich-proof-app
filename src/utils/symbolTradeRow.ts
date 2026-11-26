import type { SymbolTradeItem } from '@/api/symbol'
import {
  formatAgeFromCreateTime,
  formatNumber,
  formatSubscriptPrice,
  shortenAddress,
} from '@/utils/format'
import { formatAmountBnbCompact } from '@/utils/symbolTableRow'

export const SYMBOL_TRADE_SIDE_BUY = 0
export const SYMBOL_TRADE_SIDE_SELL = 1

export type SymbolTradeRow = {
  key: string
  side: number
  sideText: string
  sideClass: 'buy' | 'sell'
  traderText: string
  tokenAmountText: string
  bnbAmountText: string
  priceText: string
  timeText: string
}

function toNum(value?: number | string | null): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** 成交流水展示行（数据就绪后预处理） */
export function toSymbolTradeRow(
  item: SymbolTradeItem,
  buyLabel: string,
  sellLabel: string,
  agoLabel = '',
): SymbolTradeRow {
  const side = item.side === SYMBOL_TRADE_SIDE_SELL ? SYMBOL_TRADE_SIDE_SELL : SYMBOL_TRADE_SIDE_BUY
  const tokenAmount = toNum(item.tokenAmount)
  const bnbAmount = toNum(item.bnbAmount)
  const age = formatAgeFromCreateTime(item.tradeTime)
  const timeText =
    age === '-' || !agoLabel ? age : `${age} ${agoLabel}`

  return {
    key: item.id != null ? String(item.id) : `${item.txHash ?? ''}-${item.logIndex ?? ''}`,
    side,
    sideText: side === SYMBOL_TRADE_SIDE_SELL ? sellLabel : buyLabel,
    sideClass: side === SYMBOL_TRADE_SIDE_SELL ? 'sell' : 'buy',
    traderText: item.trader ? shortenAddress(item.trader, 4) || '-' : '-',
    tokenAmountText: tokenAmount != null ? formatNumber(tokenAmount, 2) : '-',
    bnbAmountText: bnbAmount != null ? formatAmountBnbCompact(bnbAmount) : '-',
    priceText: formatSubscriptPrice(item.price),
    timeText,
  }
}
