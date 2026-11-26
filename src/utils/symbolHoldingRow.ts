import type { SymbolHoldingsItem } from '@/api/symbol'
import {
  displayCreatorAddress,
  displaySymbolName,
  formatAmountBnb,
  formatAmountBnbCompact,
  hueFromAddress,
  toChangePercentView,
  type ChangeTone,
} from '@/utils/symbolTableRow'

/** 「我的持仓」表格行数据 */
export type SymbolHoldingRow = {
  token: string
  symbolImage?: string
  hue: number
  nameText: string
  creatorText: string
  sharesText: string
  marketValueText: string
  change24hText: string
  change24hTone: ChangeTone
}

export function toSymbolHoldingRow(item: SymbolHoldingsItem): SymbolHoldingRow {
  const change24h = toChangePercentView(item.change24h)
  return {
    token: item.token,
    symbolImage: item.symbolImage,
    hue: hueFromAddress(item.token),
    nameText: displaySymbolName(item),
    creatorText: displayCreatorAddress(item.creator),
    sharesText: formatAmountBnbCompact(item.balance),
    marketValueText: formatAmountBnb(item.marketValue),
    change24hText: change24h.text,
    change24hTone: change24h.tone,
  }
}
