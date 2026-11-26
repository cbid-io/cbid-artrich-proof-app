import type { SymbolItem } from '@/api/symbol'
import {
  displayCreatorAddress,
  displaySymbolName,
  formatAmountBnb,
  hueFromAddress,
  SYMBOL_TABLE_DASH,
} from '@/utils/symbolTableRow'
import { formatNumber, formatSubscriptPrice } from '@/utils/format'

/** 「我发的币」表格行数据 */
export type SymbolLaunchedRow = {
  token: string
  symbolImage?: string
  hue: number
  nameText: string
  creatorText: string
  priceText: string
  marketCapText: string
  holdersText: string
}

export function toSymbolLaunchedRow(item: SymbolItem): SymbolLaunchedRow {
  const holders = item.holders == null ? null : Number(item.holders)
  return {
    token: item.token,
    symbolImage: item.symbolImage,
    hue: hueFromAddress(item.token),
    nameText: displaySymbolName(item),
    creatorText: displayCreatorAddress(item.creator),
    priceText: formatSubscriptPrice(item.currentPrice),
    marketCapText: formatAmountBnb(item.marketCap),
    holdersText:
      holders == null || !Number.isFinite(holders)
        ? SYMBOL_TABLE_DASH
        : formatNumber(holders, 0),
  }
}
