import type { SymbolItem } from '@/api/symbol'
import { formatAgeFromCreateTime } from '@/utils/format'
import {
  displayCreatorAddress,
  displaySymbolName,
  formatAmountBnb,
  hueFromAddress,
} from '@/utils/symbolTableRow'

export type SymbolSimilarRow = {
  token: string
  nameText: string
  creatorText: string
  hue: number
  coverImageSrc?: string
  marketCapText: string
  timeText: string
}

/** 相似代币展示行（数据就绪后预处理） */
export function toSymbolSimilarRow(item: SymbolItem, agoLabel = ''): SymbolSimilarRow {
  const age = formatAgeFromCreateTime(item.createTime)
  const timeText = age === '-' || !agoLabel ? age : `${age} ${agoLabel}`

  return {
    token: item.token,
    nameText: displaySymbolName(item),
    creatorText: displayCreatorAddress(item.creator),
    hue: hueFromAddress(item.token),
    coverImageSrc: item.symbolImage,
    marketCapText: formatAmountBnb(item.marketCap),
    timeText,
  }
}
